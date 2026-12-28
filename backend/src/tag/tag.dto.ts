import { IsOptional, IsString, MaxLength } from 'class-validator';

// タグを作るときに受け取る形。名前の字数は tag.ts の決まりで見る
export class CreateTagDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20) // VarChar(20)
  color?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30) // VarChar(30)
  theme?: string | null;
}

// タグを修正するときに受け取る形。送らなかった項目は現状維持。色とテーマはnullで外す
export class UpdateTagDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  theme?: string | null;
}
