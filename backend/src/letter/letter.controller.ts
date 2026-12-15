import { Controller, Get } from '@nestjs/common';
import { LetterService } from './letter.service';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('letters')
export class LetterController {
  constructor(private readonly letterService: LetterService) {}

  // 今日の手紙を返す。手紙が無い日はletterがnullで、画面は一言を出す
  // nullだけ返すと返事の中身が空になるので、{ letter }に包む
  @Get('today')
  async today(@CurrentUser() user: { id: string }) {
    return { letter: await this.letterService.today(user.id) };
  }
}
