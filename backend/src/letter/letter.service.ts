import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LetterBox } from './letter-box';
import { Letter, pickLetter, tokyoDay } from './letter';

@Injectable()
export class LetterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly box: LetterBox,
  ) {}

  // 今日の手紙を返す。その日はじめて開いたときに1通選んで、届いた記録に残す
  // 同じ日なら、何度の開いても同じ手紙。届ける手紙が無い日はnull(一言を出す)
  async today(userId: string, now = new Date()): Promise<Letter | null> {
    const day = tokyoDay(now);
    const delivered = await this.prisma.letterDelivery.findMany({
      where: { userId },
    });

    // 今日もう届いていれば、同じ手紙を返す
    const todays = delivered.find((d) => d.day === day);
    if (todays) return this.find(todays.letterId);

    const letter = pickLetter(
      this.box.letters,
      delivered.map((d) => d.letterId),
      day,
    );
    if (!letter) return null;

    // 届いた記録に残す。同時に開かれて、もう片方が先に残していたら何もしない
    // (skipDuplicates: 同じ人・同じ日の行がもうあれば、入れずに飛ばす)
    await this.prisma.letterDelivery.createMany({
      data: [{ userId, letterId: letter.id, day }],
      skipDuplicates: true,
    });

    // 残った方の手紙を返す。同時に開かれていなければ、いま選んだ手紙
    const saved = await this.prisma.letterDelivery.findUnique({
      where: { userId_day: { userId, day } },
    });
    return saved ? this.find(saved.letterId) : null;
  }

  // 箱からidで手紙を探す。箱から消した手紙ならnull
  private find(letterId: string): Letter | null {
    return this.box.letters.find((l) => l.id === letterId) ?? null;
  }
}
