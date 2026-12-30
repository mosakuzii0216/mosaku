import type { NestExpressApplication } from '@nestjs/platform-express';

// 1回に受け取れる大きさ。日記なら30万字くらい。何も決めないと100KB(3万3千字くらい)で断ってしまう
// frontendのapiMemoRepository.tsと同じ数にする
const BODY_LIMIT = 1024 * 1024;

// 本番(main.ts)とe2eのテストで、同じにしておく設定
export function setUpApp(app: NestExpressApplication): void {
  app.useBodyParser('json', { limit: BODY_LIMIT });
}
