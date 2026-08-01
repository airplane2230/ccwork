# 태그(Tag) 기능 명세 — 확정본 (spec-fixed)

> `spec-original.md`의 기본 기능정의서를 바탕으로 설계 결정을 확정한 문서.
> 사용자와의 Q&A로 정한 항목(★)과, 위임받아 임의로 정한 항목(☆)을 구분해 표기한다.

## 확정된 핵심 결정

| #   | 항목           | 결정                                                                                            | 출처     |
| --- | -------------- | ----------------------------------------------------------------------------------------------- | -------- |
| 1   | 데이터 구조    | `Note.tags: string[]` (노트에 문자열 배열 직접 보관, 별도 컬렉션 없음)                          | ★ 사용자 |
| 2   | 태그 입력 UI   | NoteEditor 내 **칩(chip) 입력** — Enter로 추가, 칩 hover 시 x 버튼 노출로 삭제                  | ★ 사용자 |
| 3   | 필터 위치/상태 | **사이드바 상단**에 태그 칩 나열, 클릭 필터. 필터 상태는 **`App.tsx` useState**(화면 전이 상태) | ★ 사용자 |
| 4   | 태그 정규화    | 저장 시 `trim` + 빈 문자열 제거 + 대소문자 구분 없이 중복 제거                                  | ☆ 임의   |
| 5   | 필터 로직      | 단일 태그 선택(토글). "전체" 선택 시 필터 해제. 다중 선택은 범위 밖                             | ☆ 임의   |
| 6   | 태그 목록 도출 | 전역 태그 목록은 별도 저장 없이 `notes`에서 파생(모든 노트 tags를 flatten + 유니크)             | ☆ 임의   |
| 7   | 검색           | 사이드바에 키워드 검색창(제목·본문 대상). 검색어는 `App.tsx` useState                           | ★ 사용자 |
| 8   | 검색+태그 결합 | 선택 태그와 검색어를 **AND**로 결합해 목록을 좁힘                                               | ★ 사용자 |

## 데이터 모델

```ts
// src/types/note.ts
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[]; // 신규 — 기본값 []
  createdAt: string;
  updatedAt: string;
}
```

- 기존 노트(`db.json`)에 `tags`가 없을 수 있으므로, 읽을 때 `note.tags ?? []`로 방어한다.
- `db.json` 시드 데이터에도 `"tags": []`를 채워 스키마 일관성을 맞춘다.

## UI 상세

### NoteEditor — 태그 입력 (★)

- 제목/본문 아래에 태그 입력 영역 배치.
- 현재 태그들을 **칩**으로 렌더. 각 칩은 시맨틱 토큰 클래스 사용(예: `bg-muted text-foreground`).
- 칩 **hover 시에만** x 버튼(삭제) 노출 — 평상시엔 숨김(`opacity-0 group-hover:opacity-100` 패턴).
- 입력창에서 **Enter**로 현재 입력값을 태그로 추가하고 입력창 비움.
- 태그 배열은 NoteEditor 로컬 useState로 관리(기존 `title`/`content`/`saving`과 동일한 폼 상태 3분할 원칙). 저장 시 `updateNote`/`createNote`로 함께 전송.

### 사이드바 — 태그 필터 (★)

- NoteList 위에 태그 칩 바를 둔다. `[전체] [태그A] [태그B] ...`
- 선택된 태그는 활성 스타일(예: `bg-primary text-primary-foreground`), 나머지는 기본 스타일.
- 클릭 시 해당 태그로 필터 / 같은 태그 재클릭 또는 `[전체]` 클릭 시 필터 해제.
- **필터 상태(`activeTag: string | null`)는 `App.tsx` useState**에서 관리하고, 필터링된 목록을 NoteList에 props로 내려준다. Context는 건드리지 않는다.

### 사이드바 — 검색 + 태그 결합 필터 (★)

- 태그 칩 바 위(또는 아래)에 **검색 input** 하나를 둔다. placeholder 예: `노트 검색...`
- 검색 대상은 **제목 + 본문**. 대소문자 무시 부분일치(`includes`).
- 검색어(`query: string`)도 태그 필터와 동일하게 **`App.tsx` useState**로 관리 — 화면 전이 상태 3분할 원칙 유지, Context는 그대로 둔다.
- **결합 규칙(AND)**: 최종 목록 = `notes` 중
  1. `activeTag`가 있으면 해당 태그를 포함(`note.tags` includes)하고,
  2. `query`가 있으면 제목·본문에 검색어가 포함되는 것.
  - 두 조건 모두 비어 있으면 전체 노트를 보여준다.
- 필터·검색 로직은 App.tsx에서 파생값으로 계산(예: `filteredNotes`)해 NoteList에 props로 내려준다. NoteList는 여전히 자체 필터링/패칭을 하지 않는다.

```ts
// App.tsx — 파생 목록 (개념 예시)
const filteredNotes = notes.filter((note) => {
  const byTag = !activeTag || (note.tags ?? []).includes(activeTag);
  const q = query.trim().toLowerCase();
  const byQuery =
    !q || note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
  return byTag && byQuery;
});
```

## 엣지케이스 처리 (☆ 임의 결정)

1. **공백 태그**: `trim()` 후 빈 문자열이면 추가 무시.
2. **중복 태그**: 대소문자 무시 비교로 이미 있으면 추가 무시(원본 표기는 먼저 입력된 것 유지).
3. **legacy 노트**: `tags` 필드가 없는 기존 노트는 `[]`로 간주(읽기 시 방어).
4. **필터된 태그가 사라짐**: 필터 중인 태그가 마지막 노트 삭제/수정으로 없어지면 필터를 자동 해제(`activeTag = null`)한다.
5. **필터 결과 없음**: 태그·검색 결합 결과가 0개면 NoteList의 기존 "빈 상태" early return을 재사용.
6. **태그 개수/길이 제한**: 이번 범위에서는 제한하지 않음(강의 실습 단순화).
7. **검색어 공백**: `query.trim()`이 빈 문자열이면 검색 조건 없음(태그만 적용).
8. **검색·태그 동시 적용**: 태그로 좁힌 뒤 검색어로 다시 좁히는 AND. 하나를 지워도 나머지 조건은 유지.

## 구현 순서 (제안)

1. `types/note.ts`에 `tags` 추가 + `db.json` 시드에 `tags: []` 채우기.
2. `api/notes.ts`의 `createNote`/`updateNote`가 `tags`를 함께 저장하도록 시그니처 확장.
   - 주의: `createNote`는 위치 인자, `updateNote`는 `Partial<Note>` 객체 — 기존 불일치 패턴 유지.
3. NoteEditor에 칩 입력 UI + 로컬 tags state 추가.
4. `App.tsx`에 `activeTag` + `query` state, `filteredNotes` 파생 로직(태그 AND 검색), 사이드바 태그 바 + 검색창 조립.
5. NoteList는 `filteredNotes`를 props로 받아 렌더(자체 필터링/패칭 없음).

## 범위 밖 (원본 유지)

- 태그별 색상/아이콘, 자동완성/추천, 이름 일괄 변경, 다중 태그 AND/OR 필터.
