import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { LetterBox } from '../src/letter/letter-box';
import { Letter, tokyoDay } from '../src/letter/letter';

// 今日の月日(日本の日付)に書かれた手紙
const todays = (id: string): Letter => ({
  id,
  monthDay: tokyoDay(new Date()).slice(5),
  title: '歩かない日はさみしい',
  author: '種田山頭火',
  work: '行乞記',
  dateLine: '十月廿日　晴、曇、雨、そして晴',
  body: ['歩かない日はさみしい、……'],
});

describe('今日の手紙(e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  // 本物の箱の代わりに使う箱。中身はテストごとに入れ替える
  const box: { letters: Letter[] } = { letters: [] };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(LetterBox)
      .useValue(box)
      .compile();

    app = moduleFixture.createNestApplication();
    prisma = app.get(PrismaService);
    await app.init();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('今日の手紙を返して、開いた人に届いた記録を残す', async () => {
    const letter = todays('a');
    box.letters = [letter];

    const res = await request(app.getHttpServer())
      .get('/letters/today')
      .expect(200);
    expect(res.body).toEqual({ letter });

    // 初めて開いた人は、ここで匿名ユーザになる。届いた記録はその人に付く
    const user = await prisma.user.findFirstOrThrow();
    const delivery = await prisma.letterDelivery.findFirstOrThrow();
    expect(delivery).toMatchObject({ userId: user.id, letterId: 'a' });
  });

  it('同じ人がもう一度開いても、同じ手紙を返す。記録は1行のまま', async () => {
    box.letters = [todays('a'), todays('b')];
    // Cookieを持ち回って、同じ人として2回開く
    const agent = request.agent(app.getHttpServer());

    const first = await agent.get('/letters/today').expect(200);
    const again = await agent.get('/letters/today').expect(200);
    expect(again.body).toEqual(first.body);
    expect(await prisma.letterDelivery.count()).toBe(1);
  });

  it('今日の手紙が無い日は、letterをnullで返す', async () => {
    box.letters = [];

    const res = await request(app.getHttpServer())
      .get('/letters/today')
      .expect(200);
    expect(res.body).toEqual({ letter: null });
  });
});
