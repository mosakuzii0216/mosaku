import { Injectable } from '@nestjs/common';
import { Letter } from './letter';
import { LETTERS } from './box';

// 手紙の箱。先人の日記の一説を入れておく
// 中身はClaudeが青空文庫の本文からそのまま写す(手で打つと、打ち間違いがそのまま原文の書き換えになる)
@Injectable()
export class LetterBox {
  readonly letters: Letter[] = LETTERS;
}
