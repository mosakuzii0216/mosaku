import { Test } from '@nestjs/testing';
import { LetterService } from './letter.service';
import { LetterBox } from './letter-box';
import { PrismaService } from '../prisma/prisma.service';
import { Letter } from './letter';

// テスト用の手紙。中身は見ないので、idと月日だけ変える
const letter = (id: string, monthDay: string): Letter => ({
  id,
  monthDay,
  title: '歩かない日はさみしい',
  author: '種田山頭火',
  work: '行乞記',
  dateLine: '十月廿日　晴、曇、雨、そして晴',
  body: ['歩かない日はさみしい、……'],
});

// 日本の日付で、その日の正午
const noon = (day: string) => new Date(`${day}T03:00:00Z`);

describe('LetterService', () => {
  let service: LetterService;
  let prisma: PrismaService;

  // テスト用の箱。本物の箱の中身が増えても、テストが変わらないようにする
  const box = [
    letter('a', '12-16'),
    letter('b', '12-17'),
    letter('c', '12-16'),
  ];

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        LetterService,
        PrismaService,
        // 本物の箱の代わりに、テスト用の箱を使う
        { provide: LetterBox, useValue: { letters: box } },
      ],
    }).compile();

    service = module.get(LetterService);
    prisma = module.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // その人に届いた記録の数
  const countFor = (userId: string) =>
    prisma.letterDelivery.count({ where: { userId } });

  it('today()は、今日の月日の手紙を届けて、届いた記録に残す', async () => {
    const user = await prisma.user.create({ data: {} });

    expect((await service.today(user.id, noon('2026-12-16')))?.id).toBe('a');
    const rows = await prisma.letterDelivery.findMany({
      where: { userId: user.id },
    });
    expect(rows).toMatchObject([{ letterId: 'a', day: '2026-12-16' }]);
  });

  it('today()は、同じ日なら何度開いても同じ手紙を返す。記録は1行のまま', async () => {
    const user = await prisma.user.create({ data: {} });
    await service.today(user.id, noon('2026-12-16'));

    // 夜にもう一度開いた(日本の22時)
    const again = await service.today(
      user.id,
      new Date('2026-12-16T13:00:00Z'),
    );
    expect(again?.id).toBe('a');
    expect(await countFor(user.id)).toBe(1);
  });

  it('today()は、今日の月日の手紙が1通だけの日も、開き直したら同じ手紙を返す', async () => {
    const user = await prisma.user.create({ data: {} });
    await service.today(user.id, noon('2026-12-17'));

    // 本物の箱は1日に1通。開き直しても、封筒が一言に変わらない
    const again = await service.today(
      user.id,
      new Date('2026-12-17T13:00:00Z'),
    );
    expect(again?.id).toBe('b');
  });

  it('today()は、次の日には次の日の月日の手紙を届ける', async () => {
    const user = await prisma.user.create({ data: {} });
    await service.today(user.id, noon('2026-12-16'));

    expect((await service.today(user.id, noon('2026-12-17')))?.id).toBe('b');
  });

  it('today()は、次の年の同じ日には、まだ届いていない方を届ける。それも届いたらnull', async () => {
    const user = await prisma.user.create({ data: {} });
    await service.today(user.id, noon('2026-12-16'));

    expect((await service.today(user.id, noon('2027-12-16')))?.id).toBe('c');
    expect(await service.today(user.id, noon('2028-12-16'))).toBeNull();
  });

  it('today()は、今日の月日の手紙が無い日はnullを返して、記録も残さない', async () => {
    const user = await prisma.user.create({ data: {} });

    expect(await service.today(user.id, noon('2026-12-18'))).toBeNull();
    expect(await countFor(user.id)).toBe(0);
  });

  it('today()は、日本の日付で数える。世界標準時の12月15日15時は、日本の12月16日', async () => {
    const user = await prisma.user.create({ data: {} });

    const got = await service.today(user.id, new Date('2026-12-15T15:00:00Z'));
    expect(got?.id).toBe('a');
  });

  it('today()は、ほかの人に届いた手紙でも、自分にはまだ届く', async () => {
    const someone = await prisma.user.create({ data: {} });
    const user = await prisma.user.create({ data: {} });
    await service.today(someone.id, noon('2026-12-16'));

    expect((await service.today(user.id, noon('2026-12-16')))?.id).toBe('a');
  });

  it('today()は、同時に2回開かれても同じ手紙を返す。記録は1行だけ', async () => {
    const user = await prisma.user.create({ data: {} });

    const [first, second] = await Promise.all([
      service.today(user.id, noon('2026-12-16')),
      service.today(user.id, noon('2026-12-16')),
    ]);
    expect(first?.id).toBe('a');
    expect(second?.id).toBe('a');
    expect(await countFor(user.id)).toBe(1);
  });
});
