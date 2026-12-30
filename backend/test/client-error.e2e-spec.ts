import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('ClientError (e2e)', () => {
  let app: NestExpressApplication;
  let warn: jest.SpyInstance;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    await app.init();
  });

  beforeEach(() => {
    warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });

  afterEach(() => {
    warn.mockRestore();
  });

  afterAll(async () => {
    await app.close();
  });

  const send = (body: object) =>
    request(app.getHttpServer()).post('/client-errors').send(body);

  it('POST /client-errors は、画面で起きたエラーを1行のログにする', async () => {
    await send({ message: 'TypeError: x is null\nat save' }).expect(204);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      '画面でエラー「TypeError: x is null at save」',
    );
  });

  it('誰の画面かは残さない。匿名ユーザも作らない', async () => {
    const prisma = app.get(PrismaService);
    const before = await prisma.user.count();

    const res = await send({ message: 'TypeError' }).expect(204);

    expect(res.headers['set-cookie']).toBeUndefined();
    await expect(prisma.user.count()).resolves.toBe(before);
  });

  it('長すぎる知らせは400で断る', async () => {
    await send({ message: 'a'.repeat(1001) }).expect(400);

    expect(warn).not.toHaveBeenCalled();
  });
});
