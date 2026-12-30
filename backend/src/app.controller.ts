import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // 動いているかを、外から5分おきに見に来る所(ops/alerts/down.yaml)
  // サーバが動いていても、DBにつながらなければ日記は読み書きできないので、DBも確かめる
  @Get('health')
  async health() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('DBにつながりません');
    }
    return { status: 'ok' };
  }
}
