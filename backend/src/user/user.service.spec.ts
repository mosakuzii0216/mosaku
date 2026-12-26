import { Test } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UserService', () => {
  let service: UserService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [UserService, PrismaService],
    }).compile();

    service = module.get(UserService);
    prisma = module.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('IDを持たない相手にはユーザを1件作ってIDを返す', async () => {
    const user = await service.findOrCreate(undefined);

    expect(user.id).toBeDefined();
    expect(await prisma.user.count()).toBe(1);
  });

  it('既存のIDを持つ相手には作らずにそのユーザを返す', async () => {
    const existing = await prisma.user.create({ data: {} });

    const user = await service.findOrCreate(existing.id);

    expect(user.id).toBe(existing.id);
    expect(await prisma.user.count()).toBe(1);
  });

  it('DBに存在しないIDを持つ相手には新しく作り直す', async () => {
    const user = await service.findOrCreate('もう消えたID');

    expect(user.id).not.toBe('もう消えたID');
    expect(await prisma.user.count()).toBe(1);
  });

  it('merge()は匿名ユーザのメモを引き継いで匿名ユーザを消す', async () => {
    const anon = await prisma.user.create({ data: {} });
    const owner = await prisma.user.create({ data: {} });
    await prisma.memo.create({
      data: { title: '匿名で書いたメモ', content: {}, userId: anon.id },
    });

    await service.merge(anon.id, owner.id);

    const memos = await prisma.memo.findMany({ where: { userId: owner.id } });
    expect(memos).toHaveLength(1);
    expect(await prisma.user.findUnique({ where: { id: anon.id } })).toBeNull();
  });

  it('merge()は、匿名のときのタグも引き継ぐ。日記に付いたまま', async () => {
    const anon = await prisma.user.create({ data: {} });
    const owner = await prisma.user.create({ data: {} });
    const memo = await prisma.memo.create({
      data: { title: '', content: {}, userId: anon.id },
    });
    const tag = await prisma.tag.create({
      data: { userId: anon.id, name: '旅' },
    });
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    await service.merge(anon.id, owner.id);

    expect(await prisma.tag.findMany()).toMatchObject([
      { id: tag.id, userId: owner.id },
    ]);
    expect(await prisma.memoTag.findMany()).toMatchObject([
      { memoId: memo.id, tagId: tag.id },
    ]);
  });

  it('merge()は、同じ名前のタグがあれば、そちらに付け替える', async () => {
    const anon = await prisma.user.create({ data: {} });
    const owner = await prisma.user.create({ data: {} });
    const memo = await prisma.memo.create({
      data: { title: '', content: {}, userId: anon.id },
    });
    const anonTag = await prisma.tag.create({
      data: { userId: anon.id, name: '旅' },
    });
    const ownerTag = await prisma.tag.create({
      data: { userId: owner.id, name: '旅' },
    });
    await prisma.memoTag.create({
      data: { memoId: memo.id, tagId: anonTag.id },
    });

    await service.merge(anon.id, owner.id);

    expect(await prisma.tag.findMany()).toMatchObject([{ id: ownerTag.id }]);
    expect(await prisma.memoTag.findMany()).toMatchObject([
      { memoId: memo.id, tagId: ownerTag.id },
    ]);
  });

  it('merge()はパスキーを持つユーザを吸収しない', async () => {
    const other = await prisma.user.create({ data: {} });
    const owner = await prisma.user.create({ data: {} });
    await prisma.passkey.create({
      data: {
        id: 'pk-1',
        userId: other.id,
        publicKey: Buffer.from([1]),
        transports: [],
      },
    });

    await service.merge(other.id, owner.id);

    expect(
      await prisma.user.findUnique({ where: { id: other.id } }),
    ).not.toBeNull();
  });

  it('hasPasskey()はパスキーがなければfalseを返す', async () => {
    const user = await prisma.user.create({ data: {} });

    expect(await service.hasPasskey(user.id)).toBe(false);
  });

  it('hasPasskey()はパスキーが1つでもあればtrueを返す', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.passkey.create({
      data: {
        id: 'pk-1',
        userId: user.id,
        publicKey: Buffer.from([1]),
        transports: [],
      },
    });

    expect(await service.hasPasskey(user.id)).toBe(true);
  });

  it('merge()はGoogleで登録したユーザを吸収しない', async () => {
    const other = await prisma.user.create({ data: {} });
    const owner = await prisma.user.create({ data: {} });
    await prisma.account.create({
      data: {
        provider: 'google',
        providerAccountId: 'sub-1',
        userId: other.id,
      },
    });
    await service.merge(other.id, owner.id);

    expect(
      await prisma.user.findUnique({ where: { id: other.id } }),
    ).not.toBeNull();
  });

  it('hasGoogle()はGoogleと連携していなければfalseを返す', async () => {
    const user = await prisma.user.create({ data: {} });

    expect(await service.hasGoogle(user.id)).toBe(false);
  });

  it('hasGoogle()はGoogleと連携していればtrueを返す', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.account.create({
      data: { provider: 'google', providerAccountId: 'sub-1', userId: user.id },
    });

    expect(await service.hasGoogle(user.id)).toBe(true);
  });

  it('isPremium()は招待コードを使って登録した人と開発者だけtrueを返す', async () => {
    const developer = await prisma.user.create({ data: { isDeveloper: true } });
    const invited = await prisma.user.create({ data: {} });
    const other = await prisma.user.create({ data: {} });
    await prisma.invitation.create({
      data: {
        code: 'ABCDEFGH',
        createdById: developer.id,
        usedById: invited.id,
        usedAt: new Date(),
        expiresAt: new Date(),
      },
    });
    expect(await service.isPremium(developer.id)).toBe(true);
    expect(await service.isPremium(invited.id)).toBe(true);
    expect(await service.isPremium(other.id)).toBe(false);
  });
});
