import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { setUpApp } from '../src/set-up-app';

describe('Memo (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    setUpApp(app);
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

  it('POST /memos は、同じidの日記がもう一度届いても2つ作らない', async () => {
    const agent = request.agent(app.getHttpServer());
    const memo = {
      id: 'e5a1b1de-9d0c-4b52-8a54-6a3c1f0c9f11',
      title: '返事だけ届かなかった日記',
      content: { type: 'doc', content: [] },
    };
    await agent.post('/memos').send(memo).expect(201);

    const res = await agent.post('/memos').send(memo).expect(409);

    expect(res.body.memo).toMatchObject(memo);
    const { body: memos } = await agent.get('/memos').expect(200);
    expect(memos).toHaveLength(1);
  });

  it('POST /memos は、idがUUIDでなければ400で断る', async () => {
    await request(app.getHttpServer())
      .post('/memos')
      .send({ id: 'a', title: '日記', content: { type: 'doc', content: [] } })
      .expect(400);
  });

  describe('ほかの画面が先に書き換えていたとき', () => {
    const content = { type: 'doc', content: [] };

    // 日記を1つ書いて、スマホで書き換えたところ。PCは、書き換える前の中身を見ている
    async function writeOnPhone() {
      const agent = request.agent(app.getHttpServer());
      const { body: seen } = await agent
        .post('/memos')
        .send({ title: 'はじめ', content })
        .expect(201);
      await agent
        .patch(`/memos/${seen.id}`)
        .send({ title: 'スマホ', content, basedOn: seen.updatedAt })
        .expect(200);
      return { agent, seen };
    }

    it('PATCH /memos/:id は409で断って、今サーバにある日記を返す', async () => {
      const { agent, seen } = await writeOnPhone();

      const res = await agent
        .patch(`/memos/${seen.id}`)
        .send({ title: 'PC', content, basedOn: seen.updatedAt })
        .expect(409);

      expect(res.body.memo).toMatchObject({ id: seen.id, title: 'スマホ' });
      const { body: memos } = await agent.get('/memos').expect(200);
      expect(memos[0].title).toBe('スマホ');
    });

    it('basedOnを送らない古い画面からは、今までどおり書き換えられる', async () => {
      const { agent, seen } = await writeOnPhone();

      await agent
        .patch(`/memos/${seen.id}`)
        .send({ title: '古い画面', content })
        .expect(200);
    });

    it('basedOnが日時でなければ400で断る', async () => {
      const { agent, seen } = await writeOnPhone();

      await agent
        .patch(`/memos/${seen.id}`)
        .send({ title: 'PC', content, basedOn: 'きのう' })
        .expect(400);
    });
  });

  describe('長い日記', () => {
    // 1段落1000字の日記
    const long = (chars: number) => ({
      title: '長い日記',
      content: {
        type: 'doc',
        content: Array.from({ length: chars / 1000 }, () => ({
          type: 'paragraph',
          content: [{ type: 'text', text: 'あ'.repeat(1000) }],
        })),
      },
    });

    it('30万字までは保存できる', async () => {
      await request(app.getHttpServer())
        .post('/memos')
        .send(long(300_000))
        .expect(201);
    });

    it('それより長すぎる日記は413で断る', async () => {
      await request(app.getHttpServer())
        .post('/memos')
        .send(long(400_000))
        .expect(413);
    });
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
