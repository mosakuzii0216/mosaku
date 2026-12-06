import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Memo (e2e)', () => {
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

  it('POST /memos でメモを作れる', async () => {
    const agent = request.agent(app.getHttpServer());

    const res = await agent
      .post('/memos')
      .send({ title: 'テスト', content: { type: 'doc', content: [] } })
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('テスト');
  });

  it('GET /memos で一覧が取れる', async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/memos')
      .send({ title: 'テスト', content: { type: 'doc', content: [] } })
      .expect(201);

    const res = await agent.get('/memos').expect(200);

    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('テスト');
  });

  it('別のブラウザのメモは見えない', async () => {
    const alice = request.agent(app.getHttpServer());
    const bob = request.agent(app.getHttpServer());

    await alice
      .post('/memos')
      .send({ title: 'アタシのメモ', content: { type: 'doc', content: [] } })
      .expect(201);

    await bob
      .post('/memos')
      .send({ title: '他人のメモ', content: { type: 'doc', content: [] } })
      .expect(201);

    const res = await alice.get('/memos').expect(200);

    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('アタシのメモ');
  });

  it('他人のメモはPATCHで更新できない', async () => {
    const alice = request.agent(app.getHttpServer());
    const bob = request.agent(app.getHttpServer());

    const created = await alice
      .post('/memos')
      .send({ title: 'アタシのメモ', content: { type: 'doc', content: [] } })
      .expect(201);

    await bob
      .patch(`/memos/${created.body.id}`)
      .send({ title: '乗っ取り', content: { type: 'doc', content: [] } })
      .expect(404);
  });

  it('他人のメモはDELETEできない', async () => {
    const alice = request.agent(app.getHttpServer());
    const bob = request.agent(app.getHttpServer());

    const created = await alice
      .post('/memos')
      .send({ title: 'アタシのメモ', content: { type: 'doc', content: [] } })
      .expect(201);

    await bob.delete(`/memos/${created.body.id}`).expect(404);

    const res = await alice.get('/memos').expect(200);
    expect(res.body).toHaveLength(1);
  });

  it('POST /memos は101文字のタイトルを400で断る', async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/memos')
      .send({ title: 'あ'.repeat(101), content: { type: 'doc', content: [] } })
      .expect(400);
  });

  it('POST /memos はタイトルが無いと400で断る', async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/memos')
      .send({ content: { type: 'doc', content: [] } })
      .expect(400);
  });

  it('PATCH /memos/:id も101文字のタイトルを400で断る', async () => {
    const agent = request.agent(app.getHttpServer());
    const created = await agent
      .post('/memos')
      .send({ title: 'テスト', content: { type: 'doc', content: [] } })
      .expect(201);

    await agent
      .patch(`/memos/${created.body.id}`)
      .send({ title: 'あ'.repeat(101), content: { type: 'doc', content: [] } })
      .expect(400);
  });

  describe('ピン留め', () => {
    // メモを書いて、idを返す
    async function write(
      agent: ReturnType<typeof request.agent>,
      title: string,
    ) {
      const res = await agent
        .post('/memos')
        .send({ title, content: { type: 'doc', content: [] } })
        .expect(201);
      return res.body.id as string;
    }

    // 一覧のタイトルを、並んでいる順に
    async function titles(agent: ReturnType<typeof request.agent>) {
      const res = await agent.get('/memos').expect(200);
      return res.body.map((memo: { title: string }) => memo.title);
    }

    it('POST /memos/:id/pin でピン留めしたメモは、一覧の先頭に来る', async () => {
      const agent = request.agent(app.getHttpServer());
      const shopping = await write(agent, '買い物');
      await write(agent, '今日の日記');

      await agent.post(`/memos/${shopping}/pin`).expect(201);

      expect(await titles(agent)).toEqual(['買い物', '今日の日記']);
    });

    it('DELETE /memos/:id/pin で外すと、書き換えた順に戻る', async () => {
      const agent = request.agent(app.getHttpServer());
      const shopping = await write(agent, '買い物');
      await write(agent, '今日の日記');
      await agent.post(`/memos/${shopping}/pin`).expect(201);

      await agent.delete(`/memos/${shopping}/pin`).expect(200);

      expect(await titles(agent)).toEqual(['今日の日記', '買い物']);
    });

    it('ピン留めが2つあれば、あとからピン留めしたほうが先', async () => {
      const agent = request.agent(app.getHttpServer());
      const shopping = await write(agent, '買い物');
      const brainstorm = await write(agent, 'ブレスト');
      await write(agent, '今日の日記');

      await agent.post(`/memos/${brainstorm}/pin`).expect(201);
      await agent.post(`/memos/${shopping}/pin`).expect(201);

      expect(await titles(agent)).toEqual(['買い物', 'ブレスト', '今日の日記']);
    });

    it('他人のメモはピン留めも、外すこともできない', async () => {
      const alice = request.agent(app.getHttpServer());
      const bob = request.agent(app.getHttpServer());
      const memo = await write(alice, 'アタシのメモ');

      await bob.post(`/memos/${memo}/pin`).expect(404);
      await bob.delete(`/memos/${memo}/pin`).expect(404);
    });
  });
});
