import { Test } from '@nestjs/testing';
import { MemoService } from './memo.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('MemoService', () => {
  let service: MemoService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [MemoService, PrismaService],
    }).compile();

    service = module.get(MemoService);
    prisma = module.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.user.createMany({
      data: [{ id: 'user-1' }, { id: 'user-2' }],
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('create()はメモを1件作ってidを返す', async () => {
    const memo = await service.create({
      title: '2026-09-02',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });
    expect(memo.id).toBeDefined();

    const saved = await prisma.memo.findMany();
    expect(saved).toHaveLength(1);
    expect(saved[0].id).toBe(memo.id);
  });

  it('findAll()は自分のメモだけを返す', async () => {
    await service.create({
      title: 'わたしのメモ',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });
    await service.create({
      title: '他人のメモ',
      content: { type: 'doc', content: [] },
      userId: 'user-2',
    });

    const memos = await service.findAll('user-1');

    expect(memos).toHaveLength(1);
    expect(memos[0].title).toBe('わたしのメモ');
  });

  it('update()は自分のメモを更新する', async () => {
    const memo = await service.create({
      title: 'もとのタイトル',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });

    const updated = await service.update('user-1', memo.id, {
      title: '新しいタイトル',
      content: { type: 'doc', content: [] },
    });

    expect(updated.title).toBe('新しいタイトル');
  });

  it('update()は他人のメモを更新しない', async () => {
    const memo = await service.create({
      title: '他人のメモ',
      content: { type: 'doc', content: [] },
      userId: 'user-2',
    });

    await expect(
      service.update('user-1', memo.id, {
        title: '乗っ取り',
        content: { type: 'doc', content: [] },
      }),
    ).rejects.toThrow(NotFoundException);

    const saved = await prisma.memo.findUniqueOrThrow({
      where: { id: memo.id },
    });
    expect(saved.title).toBe('他人のメモ');
  });

  describe('画面が先にidを決めて送ってきたとき', () => {
    const id = 'e5a1b1de-9d0c-4b52-8a54-6a3c1f0c9f11';
    const send = (userId: string, title: string) =>
      service.create({
        id,
        title,
        content: { type: 'doc', content: [] },
        userId,
      });

    it('create()は、そのidで日記を作る', async () => {
      await expect(send('user-1', '日記')).resolves.toMatchObject({ id });
    });

    it('create()は、同じ日記がもう一度届いても2つ作らず、今の中身を付けて断る', async () => {
      await send('user-1', '日記');

      await expect(send('user-1', '日記の続き')).rejects.toMatchObject({
        response: { memo: { id, title: '日記' } },
      });
      await expect(prisma.memo.count()).resolves.toBe(1);
    });

    it('create()は、ゴミ箱に入っていたら404で断る', async () => {
      await send('user-1', '日記');
      await service.remove('user-1', id);

      await expect(send('user-1', '日記')).rejects.toThrow(NotFoundException);
    });

    it('create()は、他人の日記と同じidなら、中身を見せずに404で断る', async () => {
      await send('user-2', '他人の日記');

      await expect(send('user-1', '日記')).rejects.toThrow(NotFoundException);
    });
  });

  describe('ほかの画面が先に書き換えていたとき', () => {
    const text = (value: string) => ({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: value }] },
      ],
    });

    // PCとスマホで、同じ日記を開いたところ
    async function openOnBoth() {
      return service.create({
        title: '日記',
        content: text('はじめ'),
        userId: 'user-1',
      });
    }

    it('update()は、見ていた中身のままなら書き換える', async () => {
      const memo = await openOnBoth();

      const saved = await service.update('user-1', memo.id, {
        title: '日記',
        content: text('PCで書いた'),
        basedOn: memo.updatedAt.toISOString(),
      });

      expect(saved.content).toEqual(text('PCで書いた'));
      expect(saved.updatedAt).not.toEqual(memo.updatedAt);
    });

    it('update()は、見ていた中身より新しくなっていたら、上書きせずに、今の中身を付けて断る', async () => {
      const memo = await openOnBoth();
      const phone = await service.update('user-1', memo.id, {
        title: '日記',
        content: text('スマホで書いた'),
        basedOn: memo.updatedAt.toISOString(),
      });

      const saving = service.update('user-1', memo.id, {
        title: '日記',
        content: text('PCで書いた'),
        basedOn: memo.updatedAt.toISOString(),
      });

      await expect(saving).rejects.toThrow(ConflictException);
      await expect(saving).rejects.toMatchObject({
        response: { memo: { id: memo.id, updatedAt: phone.updatedAt } },
      });
      const now = await prisma.memo.findUniqueOrThrow({
        where: { id: memo.id },
      });
      expect(now.content).toEqual(text('スマホで書いた'));
    });

    it('update()は、2つの保存が同時に届いても、片方だけを通す', async () => {
      const memo = await openOnBoth();
      const save = (value: string) =>
        service.update('user-1', memo.id, {
          title: '日記',
          content: text(value),
          basedOn: memo.updatedAt.toISOString(),
        });

      const results = await Promise.allSettled([save('PC'), save('スマホ')]);

      expect(results.map((r) => r.status).sort()).toEqual([
        'fulfilled',
        'rejected',
      ]);
    });

    it('update()は、ゴミ箱に入っていたら404で断る', async () => {
      const memo = await openOnBoth();
      await service.remove('user-1', memo.id);

      await expect(
        service.update('user-1', memo.id, {
          title: '日記',
          content: text('PCで書いた'),
          basedOn: memo.updatedAt.toISOString(),
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  it('remove()は自分のメモをゴミ箱に移す', async () => {
    const memo = await service.create({
      title: '消すメモ',
      content: {},
      userId: 'user-1',
    });

    await service.remove('user-1', memo.id);

    // レコードは残っている
    expect(await prisma.memo.count()).toBe(1);
    // 一覧には出ない
    expect(await service.findAll('user-1')).toHaveLength(0);
    // ゴミ箱には出る
    expect(await service.findTrashed('user-1')).toHaveLength(1);
  });

  it('remove()は他人のメモを削除しない', async () => {
    const memo = await service.create({
      title: '他人のメモ',
      content: { type: 'doc', content: [] },
      userId: 'user-2',
    });

    await expect(service.remove('user-1', memo.id)).rejects.toThrow(
      NotFoundException,
    );

    expect(await prisma.memo.count()).toBe(1);
  });

  it('restore()はゴミ箱から戻す', async () => {
    const memo = await service.create({
      title: '戻すメモ',
      content: {},
      userId: 'user-1',
    });
    await service.remove('user-1', memo.id);

    await service.restore('user-1', memo.id);

    expect(await service.findAll('user-1')).toHaveLength(1);
    expect(await service.findTrashed('user-1')).toHaveLength(0);
  });

  it('purge()はゴミ箱に入っていないメモを消さない', async () => {
    const memo = await service.create({
      title: '生きてるメモ',
      content: {},
      userId: 'user-1',
    });

    await expect(service.purge('user-1', memo.id)).rejects.toThrow(
      NotFoundException,
    );
    expect(await prisma.memo.count()).toBe(1);
  });

  it('search()はタイトルと本文の両方から探す', async () => {
    await service.create({
      title: '写経の記録',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });
    await service.create({
      title: '無題',
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: '今日は写経した' }],
          },
        ],
      },
      userId: 'user-1',
    });

    expect(await service.search('user-1', '写経')).toHaveLength(2);
  });

  it('search()は他人のメモを返さない', async () => {
    await service.create({
      title: '他人の写経',
      content: { type: 'doc', content: [] },
      userId: 'user-2',
    });

    expect(await service.search('user-1', '写経')).toHaveLength(0);
  });

  it('search()はゴミ箱のメモを返さない', async () => {
    const memo = await service.create({
      title: '捨てた写経',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });
    await service.remove('user-1', memo.id);

    expect(await service.search('user-1', '写経')).toHaveLength(0);
  });

  it('search()は空文字で全件を返さない', async () => {
    await service.create({
      title: 'メモ',
      content: { type: 'doc', content: [] },
      userId: 'user-1',
    });

    expect(await service.search('user-1', '')).toHaveLength(0);
    expect(await service.search('user-1', '   ')).toHaveLength(0);
  });

  describe('ピン留め', () => {
    // 書いたのは12月1日ということにする。ピン留めしても、この日のまま残るかを見る
    const writtenAt = new Date('2026-12-01T12:00:00.000Z');

    async function write(userId: string) {
      const memo = await service.create({
        title: '買い物',
        content: { type: 'doc', content: [] },
        userId,
      });
      return prisma.memo.update({
        where: { id: memo.id },
        data: { updatedAt: writtenAt },
      });
    }

    it('pin()は自分のメモをピン留めする', async () => {
      const memo = await write('user-1');

      const pinned = await service.pin('user-1', memo.id);

      expect(pinned.pinnedAt).toBeInstanceOf(Date);
    });

    it('unpin()はピン留めを外す', async () => {
      const memo = await write('user-1');
      await service.pin('user-1', memo.id);

      const unpinned = await service.unpin('user-1', memo.id);

      expect(unpinned.pinnedAt).toBeNull();
    });

    // ピン留めは書いたことにしない。一覧の日付も並びも変えないため
    it('pin()もunpin()も、最後に書いた日(updatedAt)を変えない', async () => {
      const memo = await write('user-1');

      const pinned = await service.pin('user-1', memo.id);
      expect(pinned.updatedAt).toEqual(writtenAt);

      const unpinned = await service.unpin('user-1', memo.id);
      expect(unpinned.updatedAt).toEqual(writtenAt);
    });

    // 日時が巻き戻ると、古い中身を見ている画面の保存が、上書きの確かめをすり抜ける
    it('pin()と保存が同時に届いても、保存した日時は巻き戻らない', async () => {
      const memo = await write('user-1');
      for (let i = 0; i < 20; i += 1) {
        const [saved] = await Promise.all([
          service.update('user-1', memo.id, {
            title: `${i}回目`,
            content: { type: 'doc', content: [] },
          }),
          service.pin('user-1', memo.id),
        ]);

        const now = await prisma.memo.findUniqueOrThrow({
          where: { id: memo.id },
        });
        expect(now.updatedAt).toEqual(saved.updatedAt);
      }
    });

    it('pin()は他人のメモをピン留めしない', async () => {
      const memo = await write('user-2');

      await expect(service.pin('user-1', memo.id)).rejects.toThrow(
        NotFoundException,
      );

      const saved = await prisma.memo.findUniqueOrThrow({
        where: { id: memo.id },
      });
      expect(saved.pinnedAt).toBeNull();
    });

    it('pin()はゴミ箱のメモをピン留めしない', async () => {
      const memo = await write('user-1');
      await service.remove('user-1', memo.id);

      await expect(service.pin('user-1', memo.id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
