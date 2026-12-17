import { LetterBox } from './letter-box';

const letters = new LetterBox().letters;

// 書いた人が亡くなった年。日本では、1967年までに亡くなった人の作品は著作権が切れている
const DIED: Record<string, number> = {
  種田山頭火: 1940,
  永井荷風: 1959,
  正岡子規: 1902,
  宮本百合子: 1951,
};

// 1〜31を漢数字にする(12は十二、20は二十)
const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function kanji(n: number): string {
  const tens = Math.floor(n / 10);
  const head = tens === 0 ? '' : tens === 1 ? '十' : `${DIGITS[tens]}十`;
  return head + DIGITS[n % 10];
}

// "12-17" を "十二月十七日" にする
function kanjiDate(monthDay: string): string {
  const [month, day] = monthDay.split('-').map(Number);
  return `${kanji(month)}月${kanji(day)}日`;
}

// 日記ごとの日付の書き方をそろえる(廿は二十、卅は三十、正月は一月、朔は一日)
function plainDate(dateLine: string): string {
  return dateLine
    .replace(/廿/g, '二十')
    .replace(/卅/g, '三十')
    .replace(/^正月/, '一月')
    .replace(/朔/, '一日');
}

describe('手紙の箱', () => {
  it('12月17日から3月17日まで、どの日にも手紙が入っている', () => {
    const missing: string[] = [];
    // うるう年の2月29日も見るので、2028年の3月17日までを数える
    const day = new Date('2027-12-17T00:00:00Z');
    while (day <= new Date('2028-03-17T00:00:00Z')) {
      const monthDay = day.toISOString().slice(5, 10);
      if (!letters.some((l) => l.monthDay === monthDay)) missing.push(monthDay);
      day.setUTCDate(day.getUTCDate() + 1);
    }
    expect(missing).toEqual([]);
  });

  it('idはどれも違い、月日で終わる', () => {
    const ids = letters.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(letters.filter((l) => !l.id.endsWith(l.monthDay))).toEqual([]);
  });

  it('日付の行は、その手紙の月日から始まる', () => {
    expect(
      letters.filter(
        (l) => !plainDate(l.dateLine).startsWith(kanjiDate(l.monthDay)),
      ),
    ).toEqual([]);
  });

  it('封筒のタイトルは、本文の段落からそのまま抜いた15字まで', () => {
    expect(
      letters.filter(
        (l) => l.title.length > 15 || !l.body.some((p) => p.includes(l.title)),
      ),
    ).toEqual([]);
  });

  it('本文の段落は空でなく、青空文庫の記号(ルビ・注記・外字の印)が残っていない', () => {
    const marks = /[《》｜※〓]|［＃/;
    expect(
      letters.filter(
        (l) =>
          l.body.length === 0 ||
          l.body.some((p) => p === '' || p !== p.trim()) ||
          [l.title, l.dateLine, ...l.body].some((s) => marks.test(s)),
      ),
    ).toEqual([]);
  });

  it('書いた人は、1967年までに亡くなった人だけ', () => {
    expect(letters.filter((l) => !(DIED[l.author] <= 1967))).toEqual([]);
  });
});
