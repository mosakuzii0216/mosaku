import {
  IsISO8601,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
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

// 新しい日記は、idも画面が決めて送ってくる。返事だけが届かなくて、もう一度送られてきたときに見分ける
export class CreateMemoDto extends SaveMemoDto {
  @IsOptional()
  @IsUUID()
  id?: string;
}

// 書き換えるときは、どの時点の中身を見て書いたかも受け取る。日記のupdatedAtをそのまま送ってもらう
export class UpdateMemoDto extends SaveMemoDto {
  @IsOptional()
  @IsISO8601()
  basedOn?: string;
}
