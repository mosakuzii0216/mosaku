// タグ名の最大長
export const TAG_NAME_MAX = 20; // VarChar(20)

export function tagName(input: string): string | null {
  // 前後の空白を外してから、間の空白を1つにまとめる
  const name = input.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > 20) return null;
  return name;
}
