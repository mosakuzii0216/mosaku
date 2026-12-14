import { Letter, pickLetter, tokyoDay } from './letter';

// テスト用の手紙。中身は見ないので、idと月日だけ変える
const letter = (id: string, monthDay: string): Letter => ({
  id,
  monthDay,
  title: '歩かない日はさみしい',
  author: '種田山頭火',
  work: '行乞記',
  dateLine: '十月廿日　晴、曇、雨、そして晴',
  body: ['歩かない日はさみしい、……'],
});

describe('tokyoDay', () => {
  it('日本の日付で数える。世界標準時の15時に、日本は次の日になる', () => {
    expect(tokyoDay(new Date('2026-12-15T14:59:59Z'))).toBe('2026-12-15');
    expect(tokyoDay(new Date('2026-12-15T15:00:00Z'))).toBe('2026-12-16');
  });

  it('年をまたいでも数えられる', () => {
    expect(tokyoDay(new Date('2026-12-31T15:00:00Z'))).toBe('2027-01-01');
  });
});

describe('pickLetter', () => {
  const box = [
    letter('a', '12-16'),
    letter('b', '12-17'),
    letter('c', '12-16'),
  ];

  it('今日と同じ月日の手紙を届ける。年は見ない', () => {
    expect(pickLetter(box, [], '2026-12-17')?.id).toBe('b');
    expect(pickLetter(box, [], '2031-12-17')?.id).toBe('b');
  });

  it('同じ月日の手紙が2通あれば、箱の先にある方を届ける', () => {
    expect(pickLetter(box, [], '2026-12-16')?.id).toBe('a');
  });

  it('一度届いた手紙は二度と届けない。同じ月日の、まだ届いていない方を届ける', () => {
    expect(pickLetter(box, ['a'], '2027-12-16')?.id).toBe('c');
  });

  it('今日の月日の手紙が全部届いていたら、nullを返す(一言を出す)', () => {
    expect(pickLetter(box, ['a', 'c'], '2028-12-16')).toBeNull();
  });

  it('今日の月日の手紙が箱に無ければ、nullを返す', () => {
    expect(pickLetter(box, [], '2026-12-18')).toBeNull();
  });

  it('2月29日の手紙は、うるう年の2月29日にだけ届く', () => {
    const leap = [letter('leap', '02-29')];
    expect(pickLetter(leap, [], '2027-02-28')).toBeNull();
    expect(pickLetter(leap, [], '2028-02-29')?.id).toBe('leap');
  });
});
