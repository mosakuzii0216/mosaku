import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('タグ(e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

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

  // Cookieを持ち回る、1人の使う人
  const personOf = () => request.agent(app.getHttpServer());

  it('作ったタグが、一覧に出る', async () => {
    const me = personOf();

    const res = await me
      .post('/tags')
      .send({ name: ' 旅 ', color: 'ai' })
      .expect(201);
    expect(res.body).toMatchObject({ name: '旅', color: 'ai', theme: null });

    const list = await me.get('/tags').expect(200);
    expect(list.body).toMatchObject([
      { id: res.body.id, name: '旅', memoIds: [] },
    ]);
  });

  it('名前が無いか空なら400、同じ名前なら409', async () => {
    const me = personOf();

    await me.post('/tags').send({}).expect(400);
    await me.post('/tags').send({ name: '  ' }).expect(400);
    await me.post('/tags').send({ name: '旅' }).expect(201);
    await me.post('/tags').send({ name: '旅' }).expect(409);
  });

  it('知らない項目は捨てる。誰のタグかはCookieで決まる', async () => {
    const bob = personOf();
    await bob.get('/tags').expect(200);
    const bobId = (await prisma.user.findFirstOrThrow()).id;

    const alice = personOf();
    await alice.post('/tags').send({ name: '旅', userId: bobId }).expect(201);

    expect((await bob.get('/tags').expect(200)).body).toEqual([]);
    expect((await alice.get('/tags').expect(200)).body).toHaveLength(1);
  });
});
