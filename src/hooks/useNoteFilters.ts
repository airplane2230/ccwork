import { useState, useEffect, useMemo } from 'react';
import { Note } from '../types/note';
import { collectTags, filterNotes, hasTag } from '../lib/tags';

/**
 * 태그·검색 화면 전이 상태를 한곳에 모은 훅.
 * 상태는 App.tsx가 소유하는 것과 동일한 성격(서버 상태 아님)이며, Context는 건드리지 않는다.
 */
export function useNoteFilters(notes: Note[]) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const availableTags = useMemo(() => collectTags(notes), [notes]);
  const filteredNotes = useMemo(
    () => filterNotes(notes, { activeTag, query }),
    [notes, activeTag, query],
  );

  // 필터 중인 태그가 어떤 노트에도 남지 않으면 필터를 자동 해제한다.
  useEffect(() => {
    if (activeTag && !hasTag(availableTags, activeTag)) {
      setActiveTag(null);
    }
  }, [activeTag, availableTags]);

  // 같은 태그를 다시 누르면 해제, 다른 태그면 교체(단일 선택).
  const toggleTag = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  };

  const clearTag = () => setActiveTag(null);

  return { activeTag, query, availableTags, filteredNotes, toggleTag, clearTag, setQuery };
}
