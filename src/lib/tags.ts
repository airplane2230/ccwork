import { Note } from '../types/note';

/**
 * 태그 도메인 로직 — React·fetch에 의존하지 않는 순수 함수 모음.
 * 정규화·필터링 규칙이 여기 한곳에만 있어야 컴포넌트를 띄우지 않고 검증할 수 있다.
 */

/** 저장 전 정규화: 앞뒤 공백 제거. 빈 문자열이면 태그가 아니다. */
export function normalizeTag(raw: string): string {
  return raw.trim();
}

/** `tags` 필드가 없는 레거시 노트를 빈 배열로 방어한다. */
export function getNoteTags(note: Note): string[] {
  return note.tags ?? [];
}

/** 대소문자 무시 비교로 이미 있는 태그인지. */
export function hasTag(tags: string[], tag: string): boolean {
  const lowered = tag.toLowerCase();
  return tags.some((t) => t.toLowerCase() === lowered);
}

/**
 * 태그 추가. 공백뿐이거나 대소문자 무시 중복이면 원본을 그대로 돌려준다.
 * 원본 표기는 먼저 입력된 것을 유지한다.
 */
export function addTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw);
  if (!tag) return tags;
  if (hasTag(tags, tag)) return tags;
  return [...tags, tag];
}

/** 태그 삭제. 대소문자 무시로 일치하는 것만 제거한다. */
export function removeTag(tags: string[], tag: string): string[] {
  const lowered = tag.toLowerCase();
  return tags.filter((t) => t.toLowerCase() !== lowered);
}

/** 모든 노트의 태그를 펼쳐 중복 제거한 전역 태그 목록(파생값, 저장하지 않는다). */
export function collectTags(notes: Note[]): string[] {
  const seen = new Map<string, string>();
  for (const note of notes) {
    for (const tag of getNoteTags(note)) {
      const key = tag.toLowerCase();
      if (!seen.has(key)) seen.set(key, tag);
    }
  }
  return [...seen.values()];
}

export interface NoteFilter {
  activeTag: string | null;
  query: string;
}

/**
 * 태그 조건과 검색어 조건을 AND로 결합해 목록을 좁힌다.
 * 두 조건이 모두 비어 있으면 전체를 그대로 돌려준다.
 */
export function filterNotes(notes: Note[], { activeTag, query }: NoteFilter): Note[] {
  const q = query.trim().toLowerCase();

  return notes.filter((note) => {
    const byTag = !activeTag || hasTag(getNoteTags(note), activeTag);
    const byQuery =
      !q || note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
    return byTag && byQuery;
  });
}
