import { describe, it, expect } from 'vitest';
import { Note } from '../types/note';
import {
  normalizeTag,
  getNoteTags,
  hasTag,
  addTag,
  removeTag,
  collectTags,
  filterNotes,
} from './tags';

function makeNote(partial: Partial<Note> & { id: string }): Note {
  return {
    title: '',
    content: '',
    tags: [],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...partial,
  };
}

describe('normalizeTag', () => {
  it('앞뒤 공백을 제거한다', () => {
    expect(normalizeTag('  react  ')).toBe('react');
  });

  it('공백뿐이면 빈 문자열이 된다', () => {
    expect(normalizeTag('   ')).toBe('');
  });
});

describe('getNoteTags', () => {
  it('tags가 있으면 그대로 반환한다', () => {
    expect(getNoteTags(makeNote({ id: '1', tags: ['a'] }))).toEqual(['a']);
  });

  it('레거시 노트(tags 없음)는 빈 배열로 방어한다', () => {
    const legacy = { id: '1', title: '', content: '', createdAt: '', updatedAt: '' } as Note;
    expect(getNoteTags(legacy)).toEqual([]);
  });
});

describe('hasTag', () => {
  it('대소문자를 무시하고 비교한다', () => {
    expect(hasTag(['React'], 'react')).toBe(true);
    expect(hasTag(['React'], 'vue')).toBe(false);
  });
});

describe('addTag', () => {
  it('태그를 추가한다', () => {
    expect(addTag([], 'react')).toEqual(['react']);
  });

  it('앞뒤 공백을 제거하고 추가한다', () => {
    expect(addTag([], '  react  ')).toEqual(['react']);
  });

  it('공백뿐인 입력은 무시한다', () => {
    const tags = ['react'];
    expect(addTag(tags, '   ')).toBe(tags);
  });

  it('대소문자 무시 중복은 무시하고 먼저 입력된 표기를 유지한다', () => {
    expect(addTag(['React'], 'react')).toEqual(['React']);
  });

  it('원본 배열을 변경하지 않는다', () => {
    const tags = ['react'];
    addTag(tags, 'vue');
    expect(tags).toEqual(['react']);
  });
});

describe('removeTag', () => {
  it('일치하는 태그만 제거한다', () => {
    expect(removeTag(['react', 'vue'], 'react')).toEqual(['vue']);
  });

  it('대소문자를 무시하고 제거한다', () => {
    expect(removeTag(['React'], 'react')).toEqual([]);
  });

  it('없는 태그를 지워도 나머지는 그대로다', () => {
    expect(removeTag(['react'], 'svelte')).toEqual(['react']);
  });
});

describe('collectTags', () => {
  it('모든 노트의 태그를 펼쳐 중복 없이 모은다', () => {
    const notes = [
      makeNote({ id: '1', tags: ['react', 'ts'] }),
      makeNote({ id: '2', tags: ['ts', 'vite'] }),
    ];
    expect(collectTags(notes)).toEqual(['react', 'ts', 'vite']);
  });

  it('대소문자만 다른 태그는 하나로 보고 먼저 나온 표기를 쓴다', () => {
    const notes = [makeNote({ id: '1', tags: ['React'] }), makeNote({ id: '2', tags: ['react'] })];
    expect(collectTags(notes)).toEqual(['React']);
  });

  it('노트가 없으면 빈 배열이다', () => {
    expect(collectTags([])).toEqual([]);
  });
});

describe('filterNotes', () => {
  const notes = [
    makeNote({ id: '1', title: 'React 정리', content: '훅 정리', tags: ['react'] }),
    makeNote({ id: '2', title: '회의록', content: 'react 도입 논의', tags: ['work'] }),
    makeNote({ id: '3', title: '장보기', content: '우유', tags: [] }),
  ];

  it('조건이 모두 비면 전체를 반환한다', () => {
    expect(filterNotes(notes, { activeTag: null, query: '' })).toHaveLength(3);
  });

  it('태그로 좁힌다', () => {
    const result = filterNotes(notes, { activeTag: 'react', query: '' });
    expect(result.map((n) => n.id)).toEqual(['1']);
  });

  it('제목과 본문을 대소문자 무시 부분일치로 검색한다', () => {
    const result = filterNotes(notes, { activeTag: null, query: 'REACT' });
    expect(result.map((n) => n.id)).toEqual(['1', '2']);
  });

  it('태그와 검색어를 AND로 결합한다', () => {
    const result = filterNotes(notes, { activeTag: 'work', query: 'react' });
    expect(result.map((n) => n.id)).toEqual(['2']);
  });

  it('검색어가 공백뿐이면 검색 조건이 없는 것으로 본다', () => {
    const result = filterNotes(notes, { activeTag: 'react', query: '   ' });
    expect(result.map((n) => n.id)).toEqual(['1']);
  });

  it('조건을 만족하는 노트가 없으면 빈 배열이다', () => {
    expect(filterNotes(notes, { activeTag: 'react', query: '장보기' })).toEqual([]);
  });

  it('레거시 노트도 태그 필터에서 오류 없이 제외된다', () => {
    const legacy = { id: '9', title: 'x', content: 'y', createdAt: '', updatedAt: '' } as Note;
    expect(filterNotes([legacy], { activeTag: 'react', query: '' })).toEqual([]);
  });
});
