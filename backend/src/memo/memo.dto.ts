import {
  IsISO8601,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import type { Prisma } from '../../generated/prisma/client';

// メモを作る・更新するときに受け取る形。ここに書いていない項目は捨てる
export class SaveMemoDto {
  @IsString()
  @MaxLength(100) // VarChar(100)
  title!: string;

  @IsObject()
  content!: Prisma.InputJsonObject;
}

// 書き換えるときは、どの時点の中身を見て書いたかも受け取る。日記のupdatedAtをそのまま送ってもらう
export class UpdateMemoDto extends SaveMemoDto {
  @IsOptional()
  @IsISO8601()
  basedOn?: string;
}
