// 태그 정규화·중복 판정 규칙(ADR-004). React·fetch에 의존하지 않는 순수함수만 둔다.
// 모든 함수는 원본 배열을 변경하지 않으며, 변경이 없으면 같은 참조를 그대로 돌려준다.

export function normalizeTag(raw: string): string {
  return raw.trim();
}

export function hasTag(tags: string[], tag: string): boolean {
  const target = normalizeTag(tag).toLowerCase();
  return tags.some((t) => t.toLowerCase() === target);
}

export function addTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw);
  if (!tag) return tags;
  if (hasTag(tags, tag)) return tags;
  return [...tags, tag];
}

// tags 타입은 필수지만 실제 데이터에는 없을 수 있다(레거시 노트) — 읽기는 항상 이 함수를 거친다.
export function getNoteTags(note: { tags?: string[] }): string[] {
  return note.tags ?? [];
}
