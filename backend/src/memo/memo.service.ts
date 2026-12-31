import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Memo, Prisma } from '../../generated/prisma/client';
import { extractText } from './extract-text';

@Injectable()
export class MemoService {
  constructor(private readonly prisma: PrismaService) {}

  // idは、画面が決めて送ってくる。古い画面は送ってこないので、無ければここで付ける
  async create(input: {
    id?: string;
    title: string;
    content: Prisma.InputJsonValue;
    userId: string;
  }): Promise<Memo> {
    const { id = randomUUID() } = input;
    // 同じidの日記がもうあれば、作らない。返事だけが届かないと、同じ日記がもう一度届く
    const [saved] = await this.prisma.memo.createManyAndReturn({
      data: {
        id,
        title: input.title,
        content: input.content,
        userId: input.userId,
        contentText: extractText(input.content),
      },
      skipDuplicates: true,
    });
    return saved ?? this.refuse(input.userId, id);
  }

  async findAll(userId: string): Promise<Memo[]> {
    return this.prisma.memo.findMany({
      where: { userId, trashedAt: null },
      orderBy: [
        { pinnedAt: { sort: 'desc', nulls: 'last' } },
        { updatedAt: 'desc' },
      ],
    });
  }

  // basedOnは、書いた人が見ていた中身のupdatedAt。古い画面は送ってこないので、無ければ確かめない
  async update(
    userId: string,
    id: string,
    input: {
      title: string;
      content: Prisma.InputJsonValue;
      basedOn?: string;
    },
  ): Promise<Memo> {
    // 確かめるのと書き換えるのを1回で頼む。分けると、間にほかの画面の保存が入る
    const [saved] = await this.prisma.memo.updateManyAndReturn({
      where: { id, userId, trashedAt: null, updatedAt: input.basedOn },
      data: {
        title: input.title,
        content: input.content,
        contentText: extractText(input.content),
      },
    });
    return saved ?? this.refuse(userId, id);
  }

  // 保存を断る。その人の日記があれば、上書きせずに、今の中身を付けて409で返す
  private async refuse(userId: string, id: string): Promise<never> {
    const memo = await this.prisma.memo.findFirst({
      where: { id, userId, trashedAt: null },
    });
    if (!memo) throw new NotFoundException();
    throw new ConflictException({ memo });
  }

  // 完全削除ではなくゴミ箱へ移す
  async remove(userId: string, id: string): Promise<void> {
    const { count } = await this.prisma.memo.updateMany({
      where: { id, userId, trashedAt: null },
      data: { trashedAt: new Date() },
    });

    if (count === 0) {
      throw new NotFoundException();
    }
  }

  async findTrashed(userId: string): Promise<Memo[]> {
    return this.prisma.memo.findMany({
      where: { userId, trashedAt: { not: null } },
      orderBy: { trashedAt: 'desc' },
    });
  }

  async restore(userId: string, id: string): Promise<Memo> {
    const { count } = await this.prisma.memo.updateMany({
      where: { id, userId, trashedAt: { not: null } },
      data: { trashedAt: null },
    });

    if (count === 0) {
      throw new NotFoundException();
    }
    return this.prisma.memo.findUniqueOrThrow({ where: { id } });
  }

  // ピン留めする。一覧の一番上に並ぶ
  async pin(userId: string, id: string): Promise<Memo> {
    return this.setPinnedAt(userId, id, new Date());
  }

  // ピン留めを外す。一覧の書き換えた順の場所に戻る
  async unpin(userId: string, id: string): Promise<Memo> {
    return this.setPinnedAt(userId, id, null);
  }

  private async setPinnedAt(
    userId: string,
    id: string,
    pinnedAt: Date | null,
  ): Promise<Memo> {
    const memo = await this.prisma.memo.findFirst({
      where: { id, userId, trashedAt: null },
    });
    if (!memo) {
      throw new NotFoundException();
    }
    // ピン留めは書き換えでは無いので、最後に書いた日(updatedAt)は元のままにする。
    // 渡さないと、Prismaが今の時刻に変えてしまう
    const { updatedAt } = memo;
    const [pinned] = await this.prisma.memo.updateManyAndReturn({
      where: { id, updatedAt },
      data: { pinnedAt, updatedAt },
    });
    // 読んでから書くまでの間に保存が入っていたら、日時を巻き戻さないように、読むところからやり直す
    return pinned ?? this.setPinnedAt(userId, id, pinnedAt);
  }

  // ゴミ箱の中身だけ完全に消す。復元できない。
  async purge(userId: string, id: string): Promise<void> {
    const { count } = await this.prisma.memo.deleteMany({
      where: { id, userId, trashedAt: { not: null } },
    });

    if (count === 0) {
      throw new NotFoundException();
    }
  }

  async search(userId: string, query: string): Promise<Memo[]> {
    const q = query.trim();
    if (q === '') return [];

    return this.prisma.memo.findMany({
      where: {
        userId,
        trashedAt: null,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { contentText: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });
  }
}
