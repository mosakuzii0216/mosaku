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
  type Person = ReturnType<typeof personOf>;

  const memoOf = async (person: Person): Promise<{ id: string }> =>
    (await person.post('/memos').send({ title: '', content: {} }).expect(201))
      .body;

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

  it('直して、消せる。送らなかった項目は今のまま', async () => {
    const me = personOf();
    const { body: tag } = await me
      .post('/tags')
      .send({ name: '旅', theme: 'mori' })
      .expect(201);
    await me.post('/tags').send({ name: '仕事' }).expect(201);

    const res = await me
      .patch(`/tags/${tag.id}`)
      .send({ name: '旅行', theme: null })
      .expect(200);
    expect(res.body).toMatchObject({ name: '旅行', theme: null });

    const colored = await me
      .patch(`/tags/${tag.id}`)
      .send({ color: 'ai' })
      .expect(200);
    expect(colored.body).toMatchObject({ name: '旅行', color: 'ai' });

    // 消えるのは、そのタグだけ
    await me.delete(`/tags/${tag.id}`).expect(204);
    expect((await me.get('/tags').expect(200)).body).toMatchObject([
      { name: '仕事' },
    ]);
  });

  it('日記に付けて、外せる', async () => {
    const me = personOf();
    const memo = await memoOf(me);
    const { body: trip } = await me
      .post('/tags')
      .send({ name: '旅' })
      .expect(201);
    const { body: work } = await me
      .post('/tags')
      .send({ name: '仕事' })
      .expect(201);

    await me.put(`/tags/${trip.id}/memos/${memo.id}`).expect(204);
    await me.put(`/tags/${work.id}/memos/${memo.id}`).expect(204);
    expect((await me.get('/tags').expect(200)).body).toMatchObject([
      { name: '旅', memoIds: [memo.id] },
      { name: '仕事', memoIds: [memo.id] },
    ]);

    // 外れるのは、そのタグだけ
    await me.delete(`/tags/${trip.id}/memos/${memo.id}`).expect(204);
    expect((await me.get('/tags').expect(200)).body).toMatchObject([
      { name: '旅', memoIds: [] },
      { name: '仕事', memoIds: [memo.id] },
    ]);
  });

  it('他人のタグは、直すのも消すのも付け外しも404', async () => {
    const alice = personOf();
    const bob = personOf();
    const { body: tag } = await alice
      .post('/tags')
      .send({ name: '旅' })
      .expect(201);
    const memo = await memoOf(bob);

    await bob.patch(`/tags/${tag.id}`).send({ name: '仕事' }).expect(404);
    await bob.delete(`/tags/${tag.id}`).expect(404);
    await bob.put(`/tags/${tag.id}/memos/${memo.id}`).expect(404);
    await bob.delete(`/tags/${tag.id}/memos/${memo.id}`).expect(404);

    expect((await alice.get('/tags').expect(200)).body).toMatchObject([
      { name: '旅', memoIds: [] },
    ]);
  });
});
