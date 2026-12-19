import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserService } from '../user/user.service';
import { formatCode, generateCode, normalizeCode } from './invitation-code';
import type { Invitation } from '../../generated/prisma/client';

// 1人が持てるコードの数。開発者は上限無し
const LIMIT = 3;

// コードの状態：まだ・使われた・期限切れ・取り消し
export type InvitationStatus = 'unused' | 'used' | 'expired' | 'revoked';

// コードを使えない理由
export type CheckFailure = 'not_found' | 'used' | 'expired' | 'revoked';

// 招待コードを使えなかったとき。理由を持たせて、画面まで戻す
export class InvitationError extends Error {
  constructor(readonly reason: CheckFailure) {
    super(`招待コードを使えませんでした: ${reason}`);
  }
}

// 取り消し → 使われた → 期限切れ → まだ、の順に見る
function statusOf(invitation: Invitation, now: Date): InvitationStatus {
  if (invitation.revokedAt) return 'revoked';
  if (invitation.usedAt) return 'used';
  if (invitation.expiresAt <= now) return 'expired';
  return 'unused';
}

@Injectable()
export class InvitationService {
  private readonly logger = new Logger(InvitationService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  // コードを1枚作る。期限は作ってから1ヶ月
  // nowは、テストで時刻を決められるように受け取る(省略したら今)
  async create(userId: string, now = new Date()): Promise<Invitation> {
    if (!(await this.userService.isPremium(userId))) {
      throw new ForbiddenException(
        '招待コードを作れるのは、招待で登録した人だけです',
      );
    }
    if ((await this.remaining(userId, now)) === 0) {
      throw new ForbiddenException(`招待コードは${LIMIT}枚までです`);
    }

    // サーバの場所で日付がずれないように、UTCで1ヶ月足す
    const expiresAt = new Date(now);
    expiresAt.setUTCMonth(expiresAt.getUTCMonth() + 1);
    // 8文字で約1兆通りあるので、前に作ったコードとぶつかる心配はしない
    return this.prisma.invitation.create({
      data: {
        code: generateCode(),
        createdById: userId,
        // 作った日も、期限と同じnowで決める
        createdAt: now,
        expiresAt,
      },
    });
  }

  // あと何枚作れるか。開発者は上限が無いのでnull
  // 取り消した分と、使われないまま期限が切れた分は数えない
  async remaining(userId: string, now = new Date()): Promise<number | null> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    if (user.isDeveloper) return null;

    const count = await this.prisma.invitation.count({
      where: {
        createdById: userId,
        revokedAt: null,
        OR: [{ usedAt: { not: null } }, { expiresAt: { gt: now } }],
      },
    });
    return Math.max(LIMIT - count, 0);
  }

  // 取り消せるのは、自分が作った、まだ使われていないコードだけ
  async revoke(userId: string, id: string, now = new Date()): Promise<void> {
    const { count } = await this.prisma.invitation.updateMany({
      where: { id, createdById: userId, usedAt: null, revokedAt: null },
      data: { revokedAt: now },
    });
    if (count === 0) {
      throw new NotFoundException('取り消せるコードが見つかりません');
    }
  }

  // 自分が作ったコードの一覧。新しい順に、状態を付けて返す
  async list(userId: string, now = new Date()) {
    const invitations = await this.prisma.invitation.findMany({
      where: { createdById: userId },
      orderBy: { createdAt: 'desc' },
    });
    // 使った人のIDなどは、画面に渡さない
    return invitations.map((invitation) => ({
      id: invitation.id,
      code: formatCode(invitation.code),
      expiresAt: invitation.expiresAt,
      status: statusOf(invitation, now),
    }));
  }

  // 打ったコードを確かめる。使えればnull、使えなければ理由を返す
  async check(input: string, now = new Date()): Promise<CheckFailure | null> {
    const invitation = await this.prisma.invitation.findUnique({
      where: { code: normalizeCode(input) },
    });
    if (!invitation) return 'not_found';
    const status = statusOf(invitation, now);
    return status === 'unused' ? null : status;
  }

  // 登録のときにコードを使う。使えたらnull、使えなければ理由を返す
  async use(
    input: string,
    userId: string,
    now = new Date(),
  ): Promise<CheckFailure | null> {
    const failure = await this.check(input, now);
    if (failure) return failure;
    // 確かめてから使うまでの間に、他の人が使っていたら使えない
    const { count } = await this.prisma.invitation.updateMany({
      where: { code: normalizeCode(input), usedAt: null },
      data: { usedAt: now, usedById: userId },
    });
    if (count === 0) return 'used';

    // 招待で1人が登録したことを、Slackに知らせるために1行のログに残す
    this.logger.log(`招待で1人が登録（${await this.developerSummary()}）`);
    return null;
  }

  // 開発者が配ったコードのうち、何人が登録したか。取り消したコードは配っていないことにする
  private async developerSummary(): Promise<string> {
    const where = { createdBy: { isDeveloper: true }, revokedAt: null };
    const handleOut = await this.prisma.invitation.count({ where });
    const registered = await this.prisma.invitation.count({
      where: { ...where, usedAt: { not: null } },
    });
    return `開発者の招待は${handleOut}人中${registered}人`;
  }
}
