import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, type Tag } from '../../generated/prisma/client';
import { TAG_NAME_MAX, tagName } from './tag';

// 一覧で返す形。Tagに、付いている日記のidを足す
export type TagWithMemos = Tag & { memoIds: string[] };

// 色とテーマ。nullを送ると外す。送らなければ今のまま
export type Look = { color?: string | null; theme?: string | null };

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

  async create(userId: string, input: { name: string } & Look): Promise<Tag> {
    const name = this.nameOf(input.name);
    return this.saving(() =>
      this.prisma.tag.create({
        data: { userId, name, color: input.color, theme: input.theme },
      }),
    );
  }

  // 送った項目だけ変える
  async update(
    userId: string,
    id: string,
    input: { name?: string } & Look,
  ): Promise<Tag> {
    const name = input.name === undefined ? undefined : this.nameOf(input.name);
    const { count } = await this.saving(() =>
      this.prisma.tag.updateMany({
        where: { id, userId },
        data: { name, color: input.color, theme: input.theme },
      }),
    );

    if (count === 0) {
      throw new NotFoundException();
    }
    return this.prisma.tag.findUniqueOrThrow({ where: { id } });
  }

  // 消すと、ついていた日記からも外れる(日記は残る)
  async remove(userId: string, id: string): Promise<void> {
    const { count } = await this.prisma.tag.deleteMany({
      where: { id, userId },
    });

    if (count === 0) {
      throw new NotFoundException();
    }
  }

  // 名前を決まりどおりに整える。合わなければ400
  private nameOf(input: string): string {
    const name = tagName(input);
    if (name === null) {
      throw new BadRequestException(`タグの名前は1〜${TAG_NAME_MAX}字です`);
    }
    return name;
  }

  // 同じ名前のタグがもうあると、DBがP2002で断ってくる。それを409に変える
  private async saving<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (e) {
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
