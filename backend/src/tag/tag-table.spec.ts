import { PrismaService } from '../prisma/prisma.service';

// タグの表(tags・memo_tags)の決まりを、DBが守ってくれるかを見る
describe('tags と memo_tags', () => {
  const prisma = new PrismaService();

  beforeEach(async () => {
    // 人を消すと、その人の日記とタグと、付いていた印も一緒に消える
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const memoOf = (userId: string) =>
    prisma.memo.create({ data: { userId, title: '', content: {} } });

  it('タグを作って、日記に付けられる。色とテーマは無くてもいい', async () => {
    const user = await prisma.user.create({ data: {} });
    const memo = await memoOf(user.id);
    const tag = await prisma.tag.create({
      data: { userId: user.id, name: '旅' },
    });
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    expect(tag).toMatchObject({ name: '旅', color: null, theme: null });
    expect(await prisma.memoTag.count({ where: { tagId: tag.id } })).toBe(1);
  });

  it('同じ人に、同じ名前のタグは2つ作れない', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.tag.create({ data: { userId: user.id, name: '旅' } });

    await expect(
      prisma.tag.create({ data: { userId: user.id, name: '旅' } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('別の人なら、同じ名前のタグを作れる', async () => {
    const alice = await prisma.user.create({ data: {} });
    const bob = await prisma.user.create({ data: {} });
    await prisma.tag.create({ data: { userId: alice.id, name: '旅' } });
    await prisma.tag.create({ data: { userId: bob.id, name: '旅' } });

    expect(await prisma.tag.count()).toBe(2);
  });

  it('同じ日記に、同じタグは2回付かない', async () => {
    const user = await prisma.user.create({ data: {} });
    const memo = await memoOf(user.id);
    const tag = await prisma.tag.create({
      data: { userId: user.id, name: '旅' },
    });
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    await expect(
      prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('タグを消すと日記から外れる。日記は残る', async () => {
    const user = await prisma.user.create({ data: {} });
    const memo = await memoOf(user.id);
    const tag = await prisma.tag.create({
      data: { userId: user.id, name: '旅' },
    });
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    await prisma.tag.delete({ where: { id: tag.id } });

    expect(await prisma.memoTag.count()).toBe(0);
    expect(await prisma.memo.count({ where: { id: memo.id } })).toBe(1);
  });

  it('日記を消すと、付いていた印も消える。タグは残る', async () => {
    const user = await prisma.user.create({ data: {} });
    const memo = await memoOf(user.id);
    const tag = await prisma.tag.create({
      data: { userId: user.id, name: '旅' },
    });
    await prisma.memoTag.create({ data: { memoId: memo.id, tagId: tag.id } });

    await prisma.memo.delete({ where: { id: memo.id } });

    expect(await prisma.memoTag.count()).toBe(0);
    expect(await prisma.tag.count({ where: { id: tag.id } })).toBe(1);
  });

  it('人を消すと、その人のタグも消える', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.tag.create({ data: { userId: user.id, name: '旅' } });

    await prisma.user.delete({ where: { id: user.id } });

    expect(await prisma.tag.count()).toBe(0);
  });
});
