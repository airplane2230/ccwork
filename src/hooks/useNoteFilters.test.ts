import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { Note } from '../types/note';
import { useNoteFilters } from './useNoteFilters';

function makeNote(id: string, title: string, tags: string[]): Note {
  return {
    id,
    title,
    content: '',
    tags,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };
}

const notes = [makeNote('1', 'A', ['react']), makeNote('2', 'B', ['work'])];

describe('useNoteFilters', () => {
  it('처음에는 필터가 없고 전체 목록을 준다', () => {
    const { result } = renderHook(() => useNoteFilters(notes));
    expect(result.current.activeTag).toBeNull();
    expect(result.current.filteredNotes).toHaveLength(2);
    expect(result.current.availableTags).toEqual(['react', 'work']);
  });

  it('태그를 누르면 좁히고, 같은 태그를 다시 누르면 해제한다', () => {
    const { result } = renderHook(() => useNoteFilters(notes));

    act(() => result.current.toggleTag('react'));
    expect(result.current.filteredNotes.map((n) => n.id)).toEqual(['1']);

    act(() => result.current.toggleTag('react'));
    expect(result.current.activeTag).toBeNull();
    expect(result.current.filteredNotes).toHaveLength(2);
  });

  it('다른 태그를 누르면 교체된다(단일 선택)', () => {
    const { result } = renderHook(() => useNoteFilters(notes));

    act(() => result.current.toggleTag('react'));
    act(() => result.current.toggleTag('work'));
    expect(result.current.activeTag).toBe('work');
  });

  it('검색어와 태그를 AND로 적용한다', () => {
    const { result } = renderHook(() => useNoteFilters(notes));

    act(() => result.current.toggleTag('react'));
    act(() => result.current.setQuery('B'));
    expect(result.current.filteredNotes).toEqual([]);
  });

  it('필터 중인 태그가 사라지면 자동으로 해제한다', () => {
    const { result, rerender } = renderHook(({ list }) => useNoteFilters(list), {
      initialProps: { list: notes },
    });

    act(() => result.current.toggleTag('react'));
    expect(result.current.activeTag).toBe('react');

    // 'react' 태그를 가진 노트가 삭제된 상황
    rerender({ list: [notes[1]] });
    expect(result.current.activeTag).toBeNull();
    expect(result.current.filteredNotes).toHaveLength(1);
  });
});
