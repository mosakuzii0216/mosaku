import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, type Tag } from '../../generated/prisma/client';
import { TAG_NAME_MAX, tagName } from './tag';

// 一覧で返す形。Tagに、付いている日記のidを足す
export type TagWithMemos = Tag & { memoIds: string[] };

@Injectable()
export class TagService {
  constructor(private readonly prisma: PrismaService) {}

  // その人のタグを、作った順に。付いている日記のidも一緒に
  async findAll(userId: string): Promise<TagWithMemos[]> {
    const tags = await this.prisma.tag.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'asc' },
      include: { memoTags: { select: { memoId: true } } },
    });
    // memoTags({ memoId: 'm1' }, ...])を、memoIds(['m1', ...])に変える
    return tags.map(({ memoTags, ...tag }) => ({
      ...tag,
      memoIds: memoTags.map((m) => m.memoId),
    }));
  }

  async create(
    userId: string,
    input: { name: string; color?: string; theme?: string },
  ): Promise<Tag> {
    const name = tagName(input.name);
    if (name === null) {
      throw new BadRequestException(`タグの名前は1〜${TAG_NAME_MAX}字です`);
    }
    try {
      return await this.prisma.tag.create({
        data: { userId, name, color: input.color, theme: input.theme },
      });
    } catch (e) {
      // 同じ名前のタグがもうあると、DBがP2002で断ってくる
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('同じ名前のタグがあります');
      }
      throw e;
    }
  }
}
