import { Letter } from '../letter';
import { JANUARY } from './01';
import { FEBRUARY } from './02';
import { MARCH } from './03';
import { DECEMBER } from './12';

// 手紙の箱の中身。月ごとのファイルに分けて、3か月ぶんずつ足していく(366通まで)
export const LETTERS: Letter[] = [
  ...JANUARY,
  ...FEBRUARY,
  ...MARCH,
  ...DECEMBER,
];
