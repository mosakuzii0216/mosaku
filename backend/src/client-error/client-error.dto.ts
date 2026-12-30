import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// 画面が知らせてくるエラーの形。ここに書いていない項目は捨てる
export class ReportErrorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message!: string;
}
