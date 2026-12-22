import { TAG_NAME_MAX, tagName } from './tag';

describe('tagName', () => {
  it('前後の空白を外す。全角の空白も外す', () => {
    expect(tagName('  仕事 ')).toBe('仕事');
    expect(tagName('　旅　')).toBe('旅');
  });

  it('間の空白は1つにまとめる', () => {
    expect(tagName('読んだ  本')).toBe('読んだ 本');
    expect(tagName('読んだ　　本')).toBe('読んだ 本');
  });

  it('空や空白だけなら null', () => {
    expect(tagName('')).toBeNull();
    expect(tagName('   ')).toBeNull();
  });

  it('20字までは通す。空白を外してから数える', () => {
    expect(TAG_NAME_MAX).toBe(20);
    expect(tagName('あ'.repeat(20))).toBe('あ'.repeat(20));
    expect(tagName(` ${'あ'.repeat(20)} `)).toBe('あ'.repeat(20));
  });

  it('21字なら null', () => {
    expect(tagName('あ'.repeat(21))).toBeNull();
  });
});
