import { Body, Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { ReportErrorDto } from './client-error.dto';

// 使っている人の画面で起きたエラーを受け取る
// 誰の画面かは聞かない。app.moduleのforRoutesに入れていないので、Cookieも見ないし匿名ユーザも作らない
@Controller('client-errors')
export class ClientErrorController {
  private readonly logger = new Logger(ClientErrorController.name);

  // Slackに知らせる合図。Cloud Monitoringがこの1行を拾う(ops/alerts/frontend-error.yaml)
  // 改行があるとログが分かれるので、空白にして1行にする
  @Post()
  @HttpCode(204)
  report(@Body() body: ReportErrorDto): void {
    this.logger.warn(`画面でエラー「${body.message.replaceAll('\n', ' ')}」`);
  }
}
