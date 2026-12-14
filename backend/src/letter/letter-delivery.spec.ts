import { PrismaService } from '../prisma/prisma.service';

// 届いた記録の表(letter_deliveries)の決まりを、DBが守ってくれるかを見る
describe('letter_deliveries', () => {
  const prisma = new PrismaService();

  beforeEach(async () => {
    // 人を消すと、その人の届いた記録も一緒に消える
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('届いた手紙を、人と手紙と日付で残せる', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.letterDelivery.create({
      data: { userId: user.id, letterId: 'santoka-1020', day: '2026-12-16' },
    });

    const rows = await prisma.letterDelivery.findMany({
      where: { userId: user.id },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      letterId: 'santoka-1020',
      day: '2026-12-16',
    });
  });

  it('同じ人に、同じ手紙は二度入らない', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.letterDelivery.create({
      data: { userId: user.id, letterId: 'santoka-1020', day: '2026-12-16' },
    });

    // 次の年の同じ日でも、同じ手紙は弾かれる
    await expect(
      prisma.letterDelivery.create({
        data: { userId: user.id, letterId: 'santoka-1020', day: '2027-12-16' },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('同じ人に、1日に2通は入らない', async () => {
    const user = await prisma.user.create({ data: {} });
    await prisma.letterDelivery.create({
      data: { userId: user.id, letterId: 'santoka-1020', day: '2026-12-16' },
    });

    await expect(
      prisma.letterDelivery.create({
        data: { userId: user.id, letterId: 'soseki-1216', day: '2026-12-16' },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('別の人なら、同じ日に同じ手紙が届く', async () => {
    const a = await prisma.user.create({ data: {} });
    const b = await prisma.user.create({ data: {} });
    await prisma.letterDelivery.create({
      data: { userId: a.id, letterId: 'santoka-1020', day: '2026-12-16' },
    });
    await prisma.letterDelivery.create({
      data: { userId: b.id, letterId: 'santoka-1020', day: '2026-12-16' },
    });

    expect(await prisma.letterDelivery.count()).toBe(2);
  });
});
