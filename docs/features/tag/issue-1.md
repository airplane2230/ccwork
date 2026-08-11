# Issue #1 (TAG-01) — 노트에 태그를 붙이고 저장한다

> 근거: [`issues.md` TAG-01](./issues.md#tag-01-노트에-태그를-붙이고-저장한다) · [`prd.md`](./prd.md)(ADR-001·002·004) · [ADR-005](../../adr/005-뮤테이션-인자-스타일.md) · 승인일 2026-08-10
> 상태: **구현 완료**(2026-08-11) — 테스트 41건 전부 통과, `tsc` 통과, AC 검증 완료. 남은 미결 항목은 아래 `## 보류` 절 참조.

## 정본 문서에 대한 주의

**GitHub 이슈 #1은 이 문서의 근거가 아니다.** #1은 ADR 확정 이전에 작성되어 `CLOSED`된 낡은 이슈이며, 확정된 결정과 충돌한다. 범위는 로컬 `issues.md`의 TAG-01을 따른다.

| 항목      | GitHub #1 (폐기)            | 이 문서 (정본)                               |
| --------- | --------------------------- | -------------------------------------------- |
| 확정 키   | Enter 또는 콤마             | Enter만 (PRD §4.2)                           |
| 저장 시점 | 추가/제거 시 즉시 PATCH     | 저장 버튼에 합류 (ADR-002가 즉시 PATCH 기각) |
| 정규화    | 소문자 강제 저장            | 먼저 입력된 표기 유지 (ADR-004)              |
| 제한      | 5개·20자·문자종류 + 에러 UI | 제한 없음 (§4.5), 에러 UI 없음 (§4.6)        |
| 상태 위치 | `TagsContext` 신규          | `src/lib/` 순수함수 + 폼 로컬 state          |
| 범위      | 추가 + 제거                 | 추가만 (제거는 TAG-02)                       |

`prd.md` §6의 "구현 완료" 표기는 커밋 `8107d9d`의 되돌림 이후 한동안 사실이 아니었다(`src/lib/`·`TagChip`·`TagInput`·`Note.tags`가 모두 없는 상태였다). 2026-08-11 TDD 사이클로 전부 신규 작성해 다시 채웠다.

---

## 확정 시그니처

### 타입 (`src/types/note.ts`)

```ts
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type NoteDraft = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
```

`tags`는 노트 문서에 직접 보관한다(ADR-001). `db.json` 시드에는 `"tags": []`를 채운다.

### 도메인 (`src/lib/tags.ts`)

```ts
export function normalizeTag(raw: string): string;
export function hasTag(tags: string[], tag: string): boolean;
export function addTag(tags: string[], raw: string): string[];
export function getNoteTags(note: { tags?: string[] }): string[];
```

| 시그니처       | 한 줄 근거                                                         |
| -------------- | ------------------------------------------------------------------ |
| `normalizeTag` | AC-3(앞뒤 공백 제거), AC-4(공백만 입력 → 빈 문자열)                |
| `hasTag`       | AC-5(대소문자 무시 중복 판정). 이후 삭제·필터도 이 함수를 공유한다 |
| `addTag`       | AC-1·AC-2(추가하되 기존 태그와 순서 유지). 원본 불변, 새 배열 반환 |
| `getNoteTags`  | AC-10(레거시 노트). ADR-001의 "읽기는 항상 이 함수를 거친다" 규약  |

파라미터 타입을 `Note`가 아니라 `{ tags?: string[] }`로 둔 이유: `Note.tags`는 타입상 필수지만 런타임 데이터에는 없을 수 있다는 ADR-001의 간극을 타입으로 정직하게 표현하기 위해서다. `Note`도 이 타입에 그대로 대입된다.

React·fetch에 의존하지 않는 순수함수 계층이다(ADR-004). 모든 함수는 원본 배열을 변경하지 않으며, **변경이 없으면 같은 참조를 반환**한다.

### 뮤테이션 (ADR-005 — 이 이슈에서 Proposed → 채택)

```ts
// src/api/notes.ts
export async function createNote(note: NoteDraft): Promise<Note>;
export async function updateNote(id: string, updates: Partial<NoteDraft>): Promise<Note>;

// src/context/NotesContext.tsx
createNote(draft: NoteDraft): Promise<void>;
updateNote(id: string, updates: Partial<NoteDraft>): Promise<void>;
```

규약: **식별자는 위치 인자, 데이터는 객체 하나.** 태그가 붙으면서 `createNote(title, content, tags)`의 인자가 3개가 되는데 앞의 둘이 같은 `string`이라 순서를 바꿔 넣어도 타입 체커가 잡지 못한다. `updateNote`의 두 번째 인자를 `Partial<Note>`에서 `Partial<NoteDraft>`로 좁혀 `id`·`createdAt` 같은 클라이언트가 건드리면 안 되는 필드를 타입에서 배제한다.

### 컴포넌트 Props (ADR-002)

```ts
// src/components/TagChip.tsx
interface TagChipProps {
  label: string;
}

// src/components/TagInput.tsx
interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}
```

둘 다 `useNotes()`를 모르는 무상태 제어 컴포넌트다. `TagChip`의 삭제 콜백(`onRemove`)은 TAG-02에서 추가한다. `TagInput`이 들고 있는 유일한 상태는 입력 중인 문자열이다.

`NoteEditor`는 기존 Props를 유지하고 `tags` 로컬 `useState`를 하나 더 갖는다(ADR-002 — 폼 필드와 같은 생애주기).

### 에러 케이스

throw하는 경로는 없다. **모두 조용한 무시이며, 이는 누락이 아니라 결정이다.**

| 함수                    | 상황                           | 동작                                                |
| ----------------------- | ------------------------------ | --------------------------------------------------- |
| `addTag`                | `raw`가 공백만 또는 빈 문자열  | 원본 배열을 **같은 참조로** 반환 (AC-4)             |
| `addTag`                | 대소문자 무시 중복             | 원본 배열을 같은 참조로 반환, 기존 표기 유지 (AC-5) |
| `getNoteTags`           | `tags` 필드 없음 / `undefined` | `[]` 반환 (AC-10)                                   |
| `TagInput`              | IME 조합 중 Enter              | 추가하지 않음 (AC-6)                                |
| `NoteEditor.handleSave` | 저장 실패                      | 기존대로 `console.error`, 태그도 함께 실패 (§4.6)   |
| —                       | 개수·길이·허용 문자            | **검증하지 않는다** (§4.5)                          |

### 확정한 부수 결정

- **중복 태그 입력 시 입력창은 비운다.** 사용자는 확정 동작(Enter)을 마쳤고 그 태그는 이미 목록에 있으므로, 입력값을 남겨두면 "왜 안 들어갔지"를 되묻게 만든다. 에러 메시지는 띄우지 않는다(§4.6).
- **태그 입력창의 placeholder는 `태그 추가`다.** 기존 편집 화면이 `제목`·`내용을 입력하세요...`처럼 placeholder로 입력의 정체를 알리는 관습을 따른다. 별도 `<label>`을 붙이는 편이 접근성 측면에선 낫지만 PRD §4.6이 접근성 고도화를 범위 밖으로 두었으므로 이번엔 placeholder로 간다. 테스트는 이 문구로 입력창을 찾는다.
- **AC-9의 `취소` 버튼 경로는 이 이슈에서 검증하지 않는다.** 현재 `취소`는 아무것도 되돌리지 않는다 — `App.tsx`의 `handleDone`이 `setIsCreating(false)`만 하는데 기존 노트 편집 중에는 이미 `false`라 동기화 `useEffect`가 다시 돌지 않는다. 이는 태그와 무관한 기존 결함이며 [ADR-006](../../adr/006-편집-내용-유실-방지.md)이 다룬다. 이 이슈는 **"다른 노트를 선택했다 돌아오면 미저장 태그가 사라진다"** 경로만 검증한다.

---

## 테스트 시나리오

### `src/lib/tags.ts` — `normalizeTag`

```
[정상] normalizeTag — should 앞뒤 공백을 제거한 문자열을 반환한다 when 입력이 '  React  '일 때
[정상] normalizeTag — should 입력을 그대로 반환한다 when 공백이 없는 'React'일 때
[정상] normalizeTag — should 원래 대소문자 표기를 보존한다 when 입력이 'TypeScript'일 때
[경계] normalizeTag — should 빈 문자열을 반환한다 when 입력이 공백만일 때
[경계] normalizeTag — should 빈 문자열을 반환한다 when 입력이 빈 문자열일 때
[경계] normalizeTag — should 내부 공백은 유지한다 when 입력이 'React Native'일 때
```

### `src/lib/tags.ts` — `hasTag`

```
[정상] hasTag — should true를 반환한다 when 같은 표기의 태그가 이미 있을 때
[정상] hasTag — should true를 반환한다 when 대소문자만 다른 태그가 있을 때('React' 목록에 'react')
[정상] hasTag — should false를 반환한다 when 목록에 없는 태그일 때
[경계] hasTag — should false를 반환한다 when 태그 목록이 빈 배열일 때
[경계] hasTag — should true를 반환한다 when 비교 대상에 앞뒤 공백이 붙어 있을 때('  react  ')
```

### `src/lib/tags.ts` — `addTag`

```
[정상] addTag — should 태그가 추가된 새 배열을 반환한다 when 빈 배열에 'React'를 추가할 때
[정상] addTag — should 기존 태그 뒤에 추가한다 when ['React']에 'TypeScript'를 추가할 때
[정상] addTag — should 앞뒤 공백이 제거된 값을 저장한다 when '  React  '를 추가할 때
[경계] addTag — should 원본 배열을 변경하지 않는다 when 태그를 추가할 때
[예외] addTag — should 원본 배열을 같은 참조로 반환한다 when 입력이 공백만일 때
[예외] addTag — should 원본 배열을 같은 참조로 반환한다 when 대소문자만 다른 태그가 이미 있을 때
[예외] addTag — should 먼저 입력된 표기를 유지한다 when ['React']에 'react'를 추가할 때
```

### `src/lib/tags.ts` — `getNoteTags`

```
[정상] getNoteTags — should 노트의 태그 배열을 반환한다 when tags가 있을 때
[경계] getNoteTags — should 빈 배열을 반환한다 when tags가 빈 배열일 때
[예외] getNoteTags — should 빈 배열을 반환한다 when tags 필드 자체가 없을 때
[예외] getNoteTags — should 빈 배열을 반환한다 when tags가 undefined일 때
```

### `src/components/TagChip.tsx`

```
[정상] TagChip — should 전달받은 라벨 텍스트가 화면에 보인다 when label='React'로 렌더할 때
```

### `src/components/TagInput.tsx`

```
[정상] TagInput — should 전달받은 태그가 모두 칩으로 보인다 when tags=['React','TypeScript']로 렌더할 때
[정상] TagInput — should 'React' 칩이 새로 나타나고 입력창이 비워진다 when 입력창에 'React'를 치고 Enter를 누를 때
[정상] TagInput — should 기존 칩이 남은 채 새 칩이 뒤에 붙어 2개가 된다 when 'React'가 있는 상태에서 'TypeScript'를 치고 Enter를 누를 때
[정상] TagInput — should 앞뒤 공백이 없는 'React' 칩이 나타난다 when '  React  '를 치고 Enter를 누를 때
[경계] TagInput — should 칩이 늘지 않고 onChange도 호출되지 않는다 when 공백만 치고 Enter를 누를 때
[예외] TagInput — should 칩이 늘지 않고 기존 'React' 표기가 그대로 남는다 when 'React'가 있는 상태에서 'react'를 치고 Enter를 누를 때
[예외] TagInput — should 입력창은 비워진다 when 중복 태그를 입력하고 Enter를 누를 때
[예외] TagInput — should 칩이 추가되지 않는다 when 한글 IME 조합 중(isComposing) Enter를 누를 때
[예외] TagInput — should 칩이 추가된다 when 조합 확정 후 Enter를 한 번 더 누를 때
```

### `src/components/NoteEditor.tsx`

```
[정상] NoteEditor — should 선택한 노트의 태그가 칩으로 보인다 when 태그가 있는 노트를 열 때
[정상] NoteEditor — should tags를 포함한 draft 객체로 createNote가 호출된다 when 새 노트에 태그를 넣고 저장할 때
[정상] NoteEditor — should tags를 포함한 updates 객체로 updateNote가 호출된다 when 기존 노트에 태그를 추가하고 저장할 때
[경계] NoteEditor — should 태그 칩이 하나도 보이지 않는다 when tags가 빈 배열인 노트를 열 때
[경계] NoteEditor — should 새로 연 노트의 태그로 교체되고 이전에 추가하던 태그는 사라진다 when 태그를 추가한 뒤 저장하지 않고 다른 노트를 선택할 때
[예외] NoteEditor — should 오류 없이 빈 태그 목록으로 렌더되고 새 태그를 추가할 수 있다 when tags 필드가 없는 레거시 노트를 열 때
[예외] NoteEditor — should createNote/updateNote가 호출되지 않는다 when 제목이 비어 있고 태그만 입력한 채 저장할 때
[경계] NoteEditor — should 태그 입력창이 비워진다 when 태그를 확정하지 않고 입력만 한 채 다른 노트를 선택할 때
[경계] NoteEditor — should 태그 입력창이 비워진다 when 태그를 확정하지 않고 입력만 한 채 새 노트 작성을 시작할 때
```

뒤의 2건은 아래 `## 보류` 절에서 발견된 갭을 메운다(2026-08-11 추가). 검증 위치가 `TagInput`이 아니라 `NoteEditor`인 이유는 초기화 책임이 `NoteEditor`에 있기 때문이다 — `TagInput` 단위 테스트로는 이 계약이 잡히지 않는다.

### `src/api/notes.ts` — 시나리오 없음 (RED 단계에서 제거)

당초 "요청 본문에 tags가 포함된다" 2건을 두었으나 **작성해 보니 구현 없이도 통과했다.** `createNote`가 `JSON.stringify({ ...note, createdAt, updatedAt })`로 인자를 통째로 펼쳐 보내기 때문에, `tags`를 넣어 부르면 아무것도 고치지 않아도 본문에 실린다.

이 두 시나리오의 실제 계약은 런타임이 아니라 **타입 레벨**(`NoteDraft`에 `tags`가 있는가, `updateNote`의 두 번째 인자가 `Partial<NoteDraft>`로 좁혀졌는가)이고, vitest는 타입을 검사하지 않는다. 검증은 `npm run build`의 `tsc` 단계가 맡는다 — 지금 `Note`에 `tags`가 없으므로 GREEN 단계에서 타입 에러로 잡힌다.

아무것도 검증하지 않으면서 통과하는 테스트는 이후 회귀를 잡아주지도 않으면서 "덮여 있다"는 착각만 만들기 때문에 남기지 않는다.

---

## AC ↔ 시나리오 매핑

| AC                                 | 커버하는 시나리오                                                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1 Enter로 태그 추가             | `[정상] TagInput — 'React' 칩이 새로 나타나고 입력창이 비워진다` / `[정상] addTag — 빈 배열에 'React' 추가`                            |
| AC-2 기존 태그 유지하고 추가       | `[정상] TagInput — 기존 칩이 남은 채 새 칩이 뒤에 붙어 2개` / `[정상] addTag — ['React']에 'TypeScript' 추가`                          |
| AC-3 앞뒤 공백 제거                | `[정상] TagInput — '  React  ' 입력` / `[정상] normalizeTag — 앞뒤 공백 제거` / `[정상] addTag — 공백 제거된 값 저장`                  |
| AC-4 공백만 입력 시 무시           | `[경계] TagInput — 공백만 Enter` / `[경계] normalizeTag — 공백만이면 빈 문자열` / `[예외] addTag — 공백만이면 같은 참조 반환`          |
| AC-5 대소문자 무시 중복            | `[예외] TagInput — 'React' 있는데 'react'` / `[예외] addTag — 먼저 입력된 표기 유지` / `[정상] hasTag — 대소문자만 다를 때 true`       |
| AC-6 IME 조합 확정 Enter           | `[예외] TagInput — isComposing 중 Enter` / `[예외] TagInput — 확정 후 Enter 한 번 더`                                                  |
| AC-7 신규 노트 저장 시 태그 저장   | `[정상] NoteEditor — createNote가 tags 포함 draft로 호출` (+ 타입은 `tsc`가 검증)                                                      |
| AC-8 기존 노트 수정분 반영         | `[정상] NoteEditor — updateNote가 tags 포함 updates로 호출` / `[정상] NoteEditor — 노트를 열면 태그가 칩으로`                          |
| AC-9 취소 시 태그 변경도 버려짐    | `[경계] NoteEditor — 저장하지 않고 다른 노트를 선택하면 이전 태그가 사라진다` ※ **`취소` 버튼 경로는 미커버 — ADR-006 구현 시 다룬다** |
| AC-10 레거시 노트도 오류 없이 열림 | `[예외] NoteEditor — tags 필드 없는 노트` / `[예외] getNoteTags — tags 필드 자체가 없을 때` / `[예외] getNoteTags — undefined`         |

### 어떤 AC에도 속하지 않는 시나리오와 그 이유

| 시나리오                                              | 왜 필요한가                                                                                |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `[경계] normalizeTag — 'React Native' 내부 공백 유지` | `trim`을 "모든 공백 제거"로 잘못 구현하는 것을 막는다. 공백 포함 태그는 허용된다(§4.5).    |
| `[경계] hasTag — 빈 배열일 때 false`                  | 첫 태그 추가 경로의 진입 조건. 시그니처에서만 나오는 방어 케이스다.                        |
| `[경계] addTag — 원본 배열을 변경하지 않는다`         | ADR-004의 "순수함수는 원본을 변경하지 않는다" 규약. React 상태로 바로 넣을 수 있어야 한다. |
| `[예외] addTag/[경계] TagInput — 같은 참조 반환`      | 변경이 없을 때 같은 참조를 돌려줘야 불필요한 리렌더가 막힌다(ADR-004 Consequences).        |
| `[정상] TagChip — 라벨 렌더`                          | 무상태 컴포넌트의 최소 계약. TAG-02에서 `onRemove`가 붙을 자리를 잡아둔다.                 |
| `[예외] NoteEditor — 제목이 비면 저장되지 않는다`     | 태그만 입력하고 저장하는 경로에서 기존 검증(`NoteEditor:30`)이 살아 있는지 확인한다.       |

---

## GREEN 진행 상황

시나리오 41건 = 작성된 테스트 41건, 전부 통과(2026-08-11).

- [x] `normalizeTag` — 6건 (`src/lib/tags.ts`)
- [x] `hasTag` — 5건
- [x] `addTag` — 7건
- [x] `getNoteTags` — 4건
- [x] `TagChip` — 1건 (`src/components/TagChip.tsx`)
- [x] `TagInput` — 9건 (`src/components/TagInput.tsx`)
- [x] `NoteEditor` — 9건 (`src/components/NoteEditor.tsx`) — 뒤의 2건은 `## 보류` 절의 갭을 메운 것
- [x] `src/api/notes.ts` — 시나리오 없음(위 §"시나리오 없음" 참조). 계약은 `tsc`가 검증하며 `npm run build` 통과 확인

AC 검증 결과(`ac-verifier`): AC-1~8·10 충족, AC-9는 "다른 노트 선택" 경로만 충족하고 `취소` 버튼 경로는 문서화된 의도적 제외(ADR-006 소관).

---

## 보류 — 나중에 다시 확인할 것

### 노트를 바꿔도 태그 입력창의 미확정 문자열이 남는다 (2026-08-11 수동 확인 중 발견)

**재현**: 태그 입력창에 글자를 치고 **Enter를 누르지 않은 채** 다른 노트를 선택하거나 새 노트를 연다. → 그 글자가 새로 연 노트의 입력창에 그대로 남아 있다.

**원인**: 입력 문자열은 `TagInput`의 내부 `useState`(`TagInput.tsx:11`)이고, 노트 전환 시 폼을 초기화하는 `NoteEditor`의 `useEffect`(`NoteEditor.tsx:22-32`)는 `title`·`content`·`tags`만 리셋한다. 노트를 바꿔도 `TagInput`은 언마운트되지 않으므로 내부 state가 살아남고, 부모는 그 값의 존재를 모르니 지울 수도 없다. **확정된 칩은 부모가 소유해 노트를 따라가지만, 확정 전 문자열은 자식이 소유해 따라가지 않는다** — 두 값의 생애주기가 갈라져 있는 것이 근본 원인이다.

**왜 놓쳤나**: AC-9는 "태그를 **추가**했고"로 시작해 Enter로 확정된 칩만 다룬다. `TagInput` 시나리오 9건도 전부 단일 마운트 안에서만 검증한다. ADR-002가 "`TagInput`이 들고 있는 유일한 상태는 입력 중인 문자열"이라고 정해두었으나 **그 상태를 언제 비우는지는 정하지 않았다.** 구현 실수가 아니라 설계 문서의 빈칸이다.

**판단이 필요한 지점**: 미확정 입력을 유지하는 편이 나은 흐름도 있다(같은 태그를 여러 노트에 연달아 붙이는 경우). 다만 현재는 저장도 취소도 아닌 유령 상태라, 사용자가 그 글자를 자기가 친 것으로 오인하고 Enter를 누르면 엉뚱한 노트에 붙는다.

**이 결함은 [ADR-006](../../adr/006-편집-내용-유실-방지.md)과 같은 뿌리다** — "폼 상태를 언제 리셋하는가". `취소` 버튼이 아무것도 되돌리지 않는 기존 결함(위 §확정한 부수 결정 참조)과 함께 결정하는 편이 일관된다.

**선택지**

1. TAG-01에 AC 추가 → 시나리오 1~2건 → RED → GREEN. 구현은 `<TagInput key={selectedNoteId ?? 'new'} ... />`로 초기화 책임을 React 마운트에 맡기는 방식이 가장 작다.
2. ADR-006으로 이관해 취소 결함과 묶어 결정.
3. 의도된 동작으로 확정하고 여기에 결정으로 기록.

### 결정 (2026-08-11)

**선택지 1번 — TAG-01 안에서 해결한다.** 유지가 나은 흐름도 있으나, 저장도 취소도 아닌 유령 상태가 남아 엉뚱한 노트에 태그가 붙는 오작동이 실제 손해가 더 크다고 판단했다.

구현 방식은 세 안 중 **A안**을 골랐다.

| 안  | 방식                                                          | 판단                                                                               |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| A   | `NoteEditor`에서 `<TagInput key={selectedNoteId ?? 'new'} />` | **채택.** 시그니처가 하나도 바뀌지 않고, 초기화 책임을 React 마운트에 위임한다     |
| B   | 입력 문자열을 부모가 소유(`inputValue`/`onInputChange` props) | 기각. ADR-002의 "`TagInput`이 들고 있는 유일한 상태는 입력 중인 문자열"을 뒤집는다 |
| C   | `TagInput` 내부 `useEffect`로 `tags` 변화 감지 후 리셋        | 기각. 태그를 추가할 때도 `tags`가 바뀌므로 정상 입력 중에 오작동한다               |

검증은 `NoteEditor.test.tsx`에 둔다. `key`를 다는 주체가 `NoteEditor`이므로 `TagInput` 단위 테스트로는 이 계약이 잡히지 않는다.

`취소` 버튼 경로는 **여전히 ADR-006 소관**이다. 이 결정은 "다른 노트 선택"과 "새 노트 작성 시작" 두 전이만 다룬다.

---

## 다음 단계

TDD로 위 시나리오를 테스트 코드로 옮긴다. 순서는 `src/lib/tags.ts`(Provider·DOM 없이 검증 가능) → `TagChip`/`TagInput` → `NoteEditor`/`api` 순을 권한다.

이 이슈가 끝나면 태그를 붙여 저장하고 다시 열어도 남아 있는 상태가 되며, TAG-02(태그 삭제)와 TAG-03(태그 필터)이 열린다.
