import { Test } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { TagService } from './tag.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TagService', () => {
  let service: TagService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [TagService, PrismaService],
    }).compile();

    service = module.get(TagService);
    prisma = module.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const userOf = () => prisma.user.create({ data: {} });
  const memoOf = (userId: string) =>
    prisma.memo.create({ data: { userId, title: '', content: {} } });
  const tagOf = (userId: string, name: string, createdAt?: Date) =>
    prisma.tag.create({ data: { userId, name, createdAt } });

  it('findAll()は、その人のタグだけを作った順に返す。付いている日記のidも載せる', async () => {
    const user = await userOf();
    const other = await userOf();
    const memo = await memoOf(user.id);
    const travel = await tagOf(user.id, '旅', new Date('2026-12-01'));
    await tagOf(user.id, '仕事', new Date('2026-12-02'));
    await tagOf(other.id, '旅');
    await prisma.memoTag.create({
      data: { memoId: memo.id, tagId: travel.id },
    });

    const tags = await service.findAll(user.id);

    expect(tags.map((t) => t.name)).toEqual(['旅', '仕事']);
    expect(tags.map((t) => t.memoIds)).toEqual([[memo.id], []]);
  });

  it('create()は、名前の前後の空白を外して作る。色とテーマも残せる', async () => {
    const user = await userOf();

    const plain = await service.create(user.id, { name: '  旅 ' });
    const dressed = await service.create(user.id, {
      name: '仕事',
      color: 'ai',
      theme: 'mori',
    });

    expect(plain).toMatchObject({ name: '旅', color: null, theme: null });
    expect(dressed).toMatchObject({ name: '仕事', color: 'ai', theme: 'mori' });
  });

  it('create()は、名前が空か21字なら400で断る', async () => {
    const user = await userOf();

    const empty = service.create(user.id, { name: '   ' });
    await expect(empty).rejects.toThrow(BadRequestException);
    await expect(empty).rejects.toThrow('タグの名前は1〜20字です');
    await expect(
      service.create(user.id, { name: 'あ'.repeat(21) }),
    ).rejects.toThrow(BadRequestException);
    expect(await prisma.tag.count()).toBe(0);
  });

  it('create()は、同じ名前のタグがあれば409で断る', async () => {
    const user = await userOf();
    await tagOf(user.id, '旅');

    const again = service.create(user.id, { name: ' 旅' });
    await expect(again).rejects.toThrow(ConflictException);
    await expect(again).rejects.toThrow('同じ名前のタグがあります');
  });

  it('update()は、送った項目だけ変える。null を送ると色やテーマを外す', async () => {
    const user = await userOf();
    const tag = await service.create(user.id, {
      name: '旅',
      color: 'ai',
      theme: 'mori',
    });

    const renamed = await service.update(user.id, tag.id, { name: '旅行' });
    expect(renamed).toMatchObject({ name: '旅行', color: 'ai', theme: 'mori' });

    const plain = await service.update(user.id, tag.id, { theme: null });
    expect(plain).toMatchObject({ name: '旅行', color: 'ai', theme: null });
  });

  it('update()は、名前の決まりに合わなければ400、ほかのタグと同じ名前なら409', async () => {
    const user = await userOf();
    const tag = await tagOf(user.id, '旅');
    await tagOf(user.id, '仕事');

    await expect(
      service.update(user.id, tag.id, { name: ' ' }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.update(user.id, tag.id, { name: '仕事' }),
    ).rejects.toThrow(ConflictException);
  });

  it('update()とremove()は、他人のタグなら404', async () => {
    const owner = await userOf();
    const stranger = await userOf();
    const tag = await tagOf(owner.id, '旅');

    await expect(
      service.update(stranger.id, tag.id, { name: '仕事' }),
    ).rejects.toThrow(NotFoundException);
    await expect(service.remove(stranger.id, tag.id)).rejects.toThrow(
      NotFoundException,
    );
    expect(
      await prisma.tag.findUnique({ where: { id: tag.id } }),
    ).toMatchObject({ name: '旅' });
  });

  it('remove()は、タグを消して日記から外す。日記は残る', async () => {
    const user = await userOf();
    const memo = await memoOf(user.id);
    const tag = await tagOf(user.id, '旅');
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    await service.remove(user.id, tag.id);

    expect(await prisma.tag.count()).toBe(0);
    expect(await prisma.memoTag.count()).toBe(0);
    expect(await prisma.memo.count()).toBe(1);
  });

  it('attach()は日記にタグを付ける。2回付けても1つのまま', async () => {
    const user = await userOf();
    const memo = await memoOf(user.id);
    const tag = await tagOf(user.id, '旅');

    await service.attach(user.id, tag.id, memo.id);
    await service.attach(user.id, tag.id, memo.id);

    expect(await prisma.memoTag.findMany()).toMatchObject([
      { memoId: memo.id, tagId: tag.id },
    ]);
  });

  it('attach()は、他人の日記にも、他人のタグでも404', async () => {
    const user = await userOf();
    const stranger = await userOf();
    const myMemo = await memoOf(user.id);
    const myTag = await tagOf(user.id, '旅');
    const theirMemo = await memoOf(stranger.id);
    const theirTag = await tagOf(stranger.id, '旅');

    await expect(
      service.attach(user.id, myTag.id, theirMemo.id),
    ).rejects.toThrow(NotFoundException);
    await expect(
      service.attach(user.id, theirTag.id, myMemo.id),
    ).rejects.toThrow(NotFoundException);
    expect(await prisma.memoTag.count()).toBe(0);
  });

  it('detach()は日記からタグを外す。付いていなくても、そのまま', async () => {
    const user = await userOf();
    const memo = await memoOf(user.id);
    const tag = await tagOf(user.id, '旅');
    await service.attach(user.id, tag.id, memo.id);

    await service.detach(user.id, tag.id, memo.id);
    await service.detach(user.id, tag.id, memo.id);

    expect(await prisma.memoTag.count()).toBe(0);
  });

  it('detach()は、他人のタグなら404', async () => {
    const owner = await userOf();
    const stranger = await userOf();
    const memo = await memoOf(owner.id);
    const tag = await tagOf(owner.id, '旅');
    await service.attach(owner.id, tag.id, memo.id);

    await expect(service.detach(stranger.id, tag.id, memo.id)).rejects.toThrow(
      NotFoundException,
    );
    expect(await prisma.memoTag.count()).toBe(1);
  });
});
