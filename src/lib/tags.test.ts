import { describe, it, expect } from 'vitest';
import { normalizeTag, hasTag, addTag, removeTag, getNoteTags } from './tags';

describe('normalizeTag', () => {
  it("should 앞뒤 공백을 제거한 문자열을 반환한다 when 입력이 '  React  '일 때", () => {
    expect(normalizeTag('  React  ')).toBe('React');
  });

  it("should 입력을 그대로 반환한다 when 공백이 없는 'React'일 때", () => {
    expect(normalizeTag('React')).toBe('React');
  });

  it("should 원래 대소문자 표기를 보존한다 when 입력이 'TypeScript'일 때", () => {
    expect(normalizeTag('TypeScript')).toBe('TypeScript');
  });

  it('should 빈 문자열을 반환한다 when 입력이 공백만일 때', () => {
    expect(normalizeTag('   ')).toBe('');
  });

  it('should 빈 문자열을 반환한다 when 입력이 빈 문자열일 때', () => {
    expect(normalizeTag('')).toBe('');
  });

  it("should 내부 공백은 유지한다 when 입력이 'React Native'일 때", () => {
    expect(normalizeTag('  React Native  ')).toBe('React Native');
  });
});

describe('hasTag', () => {
  it('should true를 반환한다 when 같은 표기의 태그가 이미 있을 때', () => {
    expect(hasTag(['React', 'TypeScript'], 'React')).toBe(true);
  });

  it("should true를 반환한다 when 대소문자만 다른 태그가 있을 때('React' 목록에 'react')", () => {
    expect(hasTag(['React'], 'react')).toBe(true);
  });

  it('should false를 반환한다 when 목록에 없는 태그일 때', () => {
    expect(hasTag(['React'], 'Vite')).toBe(false);
  });

  it('should false를 반환한다 when 태그 목록이 빈 배열일 때', () => {
    expect(hasTag([], 'React')).toBe(false);
  });

  it("should true를 반환한다 when 비교 대상에 앞뒤 공백이 붙어 있을 때('  react  ')", () => {
    expect(hasTag(['React'], '  react  ')).toBe(true);
  });
});

describe('addTag', () => {
  it("should 태그가 추가된 새 배열을 반환한다 when 빈 배열에 'React'를 추가할 때", () => {
    expect(addTag([], 'React')).toEqual(['React']);
  });

  it("should 기존 태그 뒤에 추가한다 when ['React']에 'TypeScript'를 추가할 때", () => {
    expect(addTag(['React'], 'TypeScript')).toEqual(['React', 'TypeScript']);
  });

  it("should 앞뒤 공백이 제거된 값을 저장한다 when '  React  '를 추가할 때", () => {
    expect(addTag([], '  React  ')).toEqual(['React']);
  });

  it('should 원본 배열을 변경하지 않는다 when 태그를 추가할 때', () => {
    const tags = ['React'];
    addTag(tags, 'TypeScript');
    expect(tags).toEqual(['React']);
  });

  // "변경이 없으면 같은 참조를 반환한다"는 ADR-004의 결정이므로 toEqual이 아니라 toBe로 검증한다
  it('should 원본 배열을 같은 참조로 반환한다 when 입력이 공백만일 때', () => {
    const tags = ['React'];
    expect(addTag(tags, '   ')).toBe(tags);
  });

  it('should 원본 배열을 같은 참조로 반환한다 when 대소문자만 다른 태그가 이미 있을 때', () => {
    const tags = ['React'];
    expect(addTag(tags, 'react')).toBe(tags);
  });

  it("should 먼저 입력된 표기를 유지한다 when ['React']에 'react'를 추가할 때", () => {
    expect(addTag(['React'], 'react')).toEqual(['React']);
  });
});

describe('removeTag', () => {
  it("should 해당 태그만 빠진 ['React','Vite']를 반환한다 when ['React','TypeScript','Vite']에서 'TypeScript'를 제거할 때", () => {
    expect(removeTag(['React', 'TypeScript', 'Vite'], 'TypeScript')).toEqual(['React', 'Vite']);
  });

  it('should 원본 배열이 변경되지 않는다 when 태그를 제거할 때', () => {
    const tags = ['React', 'TypeScript'];
    removeTag(tags, 'TypeScript');
    expect(tags).toEqual(['React', 'TypeScript']);
  });

  it('should 제거 전과 다른 새 배열 참조를 반환한다 when 실제로 태그가 제거될 때', () => {
    const tags = ['React', 'TypeScript'];
    expect(removeTag(tags, 'TypeScript')).not.toBe(tags);
  });

  it('should 첫 번째 태그가 빠지고 나머지 순서가 유지된다 when 목록 맨 앞 태그를 제거할 때', () => {
    expect(removeTag(['React', 'TypeScript', 'Vite'], 'React')).toEqual(['TypeScript', 'Vite']);
  });

  it('should 마지막 태그가 빠지고 나머지 순서가 유지된다 when 목록 맨 끝 태그를 제거할 때', () => {
    expect(removeTag(['React', 'TypeScript', 'Vite'], 'Vite')).toEqual(['React', 'TypeScript']);
  });

  it('should 빈 배열을 반환한다 when 태그가 하나뿐인 배열에서 그 태그를 제거할 때', () => {
    expect(removeTag(['React'], 'React')).toEqual([]);
  });

  it("should 대소문자가 달라도 제거된다 when ['React']에서 'react'를 제거할 때", () => {
    expect(removeTag(['React'], 'react')).toEqual([]);
  });

  it("should 앞뒤 공백을 무시하고 제거된다 when ['React']에서 '  React  '를 제거할 때", () => {
    expect(removeTag(['React'], '  React  ')).toEqual([]);
  });

  it("should 대소문자만 다른 중복이 모두 빠진 ['Vite']를 반환한다 when ['React','react','Vite']에서 'REACT'를 제거할 때", () => {
    expect(removeTag(['React', 'react', 'Vite'], 'REACT')).toEqual(['Vite']);
  });

  // "변경이 없으면 같은 참조를 반환한다"는 확정된 계약이므로 toEqual이 아니라 toBe로 검증한다
  it('should 같은 배열 참조를 그대로 반환한다 when 목록에 없는 태그를 제거할 때', () => {
    const tags = ['React', 'TypeScript'];
    expect(removeTag(tags, 'Vite')).toBe(tags);
  });

  it('should 같은 배열 참조를 그대로 반환한다 when 빈 문자열이나 공백만 넘길 때', () => {
    const tags = ['React'];
    expect(removeTag(tags, '')).toBe(tags);
    expect(removeTag(tags, '   ')).toBe(tags);
  });

  it('should 같은 배열 참조를 그대로 반환한다 when 빈 배열에서 제거를 시도할 때', () => {
    const tags: string[] = [];
    expect(removeTag(tags, 'React')).toBe(tags);
  });
});

describe('getNoteTags', () => {
  it('should 노트의 태그 배열을 반환한다 when tags가 있을 때', () => {
    expect(getNoteTags({ tags: ['React', 'TypeScript'] })).toEqual(['React', 'TypeScript']);
  });

  it('should 빈 배열을 반환한다 when tags가 빈 배열일 때', () => {
    expect(getNoteTags({ tags: [] })).toEqual([]);
  });

  it('should 빈 배열을 반환한다 when tags 필드 자체가 없을 때', () => {
    expect(getNoteTags({})).toEqual([]);
  });

  it('should 빈 배열을 반환한다 when tags가 undefined일 때', () => {
    expect(getNoteTags({ tags: undefined })).toEqual([]);
  });
});
