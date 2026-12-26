import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '../../generated/prisma/client';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  // IDが無い、またはそのIDのユーザがDBに居ない場合は、新しく1件作って返す
  async findOrCreate(userId?: string): Promise<User> {
    if (userId) {
      const found = await this.prisma.user.findUnique({
        where: { id: userId },
      });
      if (found) return found;
    }
    return this.prisma.user.create({ data: {} });
  }

  // 匿名ユーザのメモとタグを本登録ユーザに引き継いで、匿名ユーザを消す
  async merge(fromUserId: string, toUserId: string): Promise<void> {
    if (fromUserId === toUserId) return;

    // パスキーやGoogleで登録済みのユーザは別人なので統合しない
    if (await this.isRegistered(fromUserId)) return;

    await this.prisma.$transaction(async (tx) => {
      await tx.memo.updateMany({
        where: { userId: fromUserId },
        data: { userId: toUserId },
      });
      // タグは、同じ名前のタグがあればそちらに付け替え、無ければそのまま渡す
      const mine = await tx.tag.findMany({ where: { userId: toUserId } });
      const theirs = await tx.tag.findMany({
        where: { userId: fromUserId },
        include: { memoTags: true },
      });
      for (const tag of theirs) {
        const same = mine.find((t) => t.name === tag.name);
        if (same) {
          await tx.memoTag.createMany({
            data: tag.memoTags.map((m) => ({
              memoId: m.memoId,
              tagId: same.id,
            })),
            skipDuplicates: true,
          });
        } else {
          await tx.tag.update({
            where: { id: tag.id },
            data: { userId: toUserId },
          });
        }
      }
      await tx.user.delete({ where: { id: fromUserId } });
    });
  }

  // パスキーを1つでも持っているか (=本登録済みか)
  async hasPasskey(userId: string): Promise<boolean> {
    const count = await this.prisma.passkey.count({ where: { userId } });
    return count > 0;
  }

  // Googleと連携しているか
  async hasGoogle(userId: string): Promise<boolean> {
    const count = await this.prisma.account.count({
      where: { userId, provider: 'google' },
    });
    return count > 0;
  }

  // パスキーかGoogleか、本登録の手段を1つでも持っているか
  async isRegistered(userId: string): Promise<boolean> {
    const [passkeys, accounts] = await Promise.all([
      this.prisma.passkey.count({ where: { userId } }),
      this.prisma.account.count({ where: { userId } }),
    ]);
    return passkeys + accounts > 0;
  }

  // プレミアムか（招待コードを使って登録した人か、開発者か）
  async isPremium(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { usedInvitation: true },
    });
    if (!user) return false;
    return user.isDeveloper || user.usedInvitation !== null;
  }
}
