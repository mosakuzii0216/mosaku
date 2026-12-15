import { Module } from '@nestjs/common';
import { LetterController } from './letter.controller';
import { LetterService } from './letter.service';
import { LetterBox } from './letter-box';

@Module({
  controllers: [LetterController],
  providers: [LetterService, LetterBox],
})
export class LetterModule {}
