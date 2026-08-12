# Issue #3 (TAG-02) — 붙인 태그를 지운다

> 근거: [GitHub #3](https://github.com/airplane2230/ccwork/issues/3) · [`issues.md` TAG-02](./issues.md#tag-02-붙인-태그를-지운다) · [`prd.md`](./prd.md)(ADR-002·004) · [`chip.md` §2 삭제 칩](../../design-system/patterns/chip.md) · 승인일 2026-08-12
> 상태: **GREEN 완료**(2026-08-12) — 테스트 65건 전부 통과(기준선 41 + 신규 24), `npm run build` 통과. 아래 `## GREEN 진행 상황` 참조.

## 시작 시점의 코드 상태

- `src/lib/tags.ts` — `normalizeTag` / `hasTag` / `addTag` / `getNoteTags` 존재, **`removeTag` 없음**
- `src/components/TagChip.tsx` — `label`만 받는 무상태 컴포넌트, **삭제 버튼 없음**
- `src/components/NoteEditor.tsx` — `tags` 로컬 state와 저장 경로가 이미 완성되어 있어 **이번 이슈에서 수정하지 않는다**
- 기준선 테스트 41건(도메인 22 · TagInput 9 · NoteEditor 9 · TagChip 1) 전부 통과

디자인은 새로 정하지 않는다. `docs/design-system/patterns/chip.md` §2 "삭제 칩"이 마크업·클래스·`aria-label`까지 정본으로 확정해 두었으므로 그대로 따른다.

---

## 확정 시그니처

### 도메인 (`src/lib/tags.ts`)

```ts
export function removeTag(tags: string[], raw: string): string[];
```

| 시그니처    | 한 줄 근거                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| `removeTag` | AC-4(해당 태그만 제거, 나머지 순서 유지). 매칭은 ADR-004의 "삭제·필터도 같은 대소문자 무시 비교" 규칙을 `hasTag`와 공유한다 |

기존 함수와 동일한 계약을 지킨다 — **원본 배열 불변**, **변경이 없으면 같은 참조를 그대로 반환**.

### 에러 케이스

| 함수        | 상황                                    | 동작                                             |
| ----------- | --------------------------------------- | ------------------------------------------------ |
| `removeTag` | 목록에 없는 태그                        | 조용한 무시 — 같은 배열 참조 반환 (throw 안 함)  |
| `removeTag` | 빈 문자열 / 공백만                      | `normalizeTag` 결과가 빈 문자열 → 같은 배열 반환 |
| `removeTag` | 빈 배열                                 | 같은 배열 반환                                   |
| `removeTag` | 대소문자만 다른 태그(`react` → `React`) | **제거한다** (ADR-004)                           |
| `removeTag` | 대소문자만 다른 중복이 여럿             | **전부 제거한다**                                |
| `TagChip`   | `onRemove` 미전달                       | × 버튼을 렌더하지 않는다                         |

### 컴포넌트 Props

```ts
// src/components/TagChip.tsx
interface TagChipProps {
  label: string;
  onRemove?: () => void;
}

// src/components/TagInput.tsx — 변경 없음
interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}
```

`TagInput`은 `onRemove={() => onChange(removeTag(tags, tag))}`로 연결만 한다. `NoteEditor`는 이미 `onChange={setTags}`로 받아 저장 시 `tags`를 함께 보내므로 **한 줄도 바뀌지 않는다** — AC-5는 기존 경로가 그대로 만족시킨다.

### 판단이 갈린 지점과 선택 이유

| 지점                      | 선택                     | 버린 안과 이유                                                                                                                                                                                                                       |
| ------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onRemove` 필수 여부      | **optional**             | required — × 없는 칩을 타입이 막아주지만, `chip.md`가 "필터 칩과 삭제 칩은 겸하지 않는다"고 못박아 TAG-03의 `TagBar`에 삭제 없는 칩이 필요하고, 기존 `TagChip.test.tsx`가 깨진다                                                     |
| 콜백 시그니처             | **`() => void`**         | `(label: string) => void` — `TagInput`이 `map` 안에서 이미 `tag`를 쥐고 있어 클로저면 충분하다. 자식이 라벨을 되돌려주고 부모가 그걸 믿는 신뢰 경로를 만들지 않는다                                                                  |
| 대소문자 중복이 여럿일 때 | **전부 제거**            | 첫 하나만 제거 — `addTag`가 막으므로 정상 경로엔 없지만 `db.json`을 손으로 고친 데이터엔 있을 수 있다. "그 태그는 사라진다"는 기대에 맞고 `filter` 한 줄로 끝난다                                                                    |
| hover 가시성 검증 방법    | **클래스 계약 단언 (a)** | (b) 육안 확인만 — jsdom에 Tailwind 스타일시트가 없어 `opacity-0`/`group-hover:*`이 계산된 스타일로 나타나지 않고 `toBeVisible()`도 opacity를 보지 않는다. 클래스 단언이 디자인 시스템 계약을 기계적으로 지킬 수 있는 유일한 방법이다 |

---

## 테스트 시나리오

총 25건(최초 승인 24건 + `ac-verifier` 지적으로 추가한 Space 1건). 형식은 `[분류] 대상 — should {결과} when {상황}`.

### `src/lib/tags.ts` — `removeTag` (12건)

**정상**

```
[정상] removeTag — should 해당 태그만 빠진 ['React','Vite']를 반환한다 when ['React','TypeScript','Vite']에서 'TypeScript'를 제거할 때
[정상] removeTag — should 원본 배열이 변경되지 않는다 when 태그를 제거할 때
[정상] removeTag — should 제거 전과 다른 새 배열 참조를 반환한다 when 실제로 태그가 제거될 때
```

**경계**

```
[경계] removeTag — should 첫 번째 태그가 빠지고 나머지 순서가 유지된다 when 목록 맨 앞 태그를 제거할 때
[경계] removeTag — should 마지막 태그가 빠지고 나머지 순서가 유지된다 when 목록 맨 끝 태그를 제거할 때
[경계] removeTag — should 빈 배열을 반환한다 when 태그가 하나뿐인 배열에서 그 태그를 제거할 때
[경계] removeTag — should 대소문자가 달라도 제거된다 when ['React']에서 'react'를 제거할 때
[경계] removeTag — should 앞뒤 공백을 무시하고 제거된다 when ['React']에서 '  React  '를 제거할 때
[경계] removeTag — should 대소문자만 다른 중복이 모두 빠진 ['Vite']를 반환한다 when ['React','react','Vite']에서 'REACT'를 제거할 때
```

**예외**

```
[예외] removeTag — should 같은 배열 참조를 그대로 반환한다 when 목록에 없는 태그를 제거할 때
[예외] removeTag — should 같은 배열 참조를 그대로 반환한다 when 빈 문자열이나 공백만 넘길 때
[예외] removeTag — should 같은 배열 참조를 그대로 반환한다 when 빈 배열에서 제거를 시도할 때
```

### `src/components/TagChip.tsx` (7건)

**정상**

```
[정상] TagChip — should 'React 태그 삭제' 라벨을 가진 버튼이 보인다 when onRemove를 전달할 때
[정상] TagChip — should onRemove가 한 번 호출된다 when 삭제 버튼을 클릭할 때
[정상] TagChip — should 삭제 버튼이 평상시 숨김(opacity-0)·hover 노출(group-hover:opacity-100)·포커스 노출(focus-visible:opacity-100) 클래스를 모두 갖는다 when onRemove를 전달할 때
```

**경계**

```
[경계] TagChip — should 삭제 버튼이 포커스를 받는다 when Tab으로 이동할 때
[경계] TagChip — should onRemove가 호출된다 when 삭제 버튼에 포커스한 채 Enter를 누를 때
[경계] TagChip — should onRemove가 호출된다 when 삭제 버튼에 포커스한 채 Space를 누를 때
```

> Space 시나리오는 최초 승인 시 "네이티브 `<button>`이라 Enter와 같은 click 경로를 타므로 별개 결함을 잡지 못한다"는 이유로 제외했다가, `ac-verifier` 검증에서 **AC-3 원문이 Enter/Space를 동등하게 명시**한다는 지적을 받고 2026-08-12에 되살렸다. 구현이 `<div role="button">`처럼 바뀌어 Enter만 수동 처리하면 지금 스위트는 초록불로 남는다.

**예외**

```
[예외] TagChip — should 삭제 버튼이 렌더되지 않는다 when onRemove를 전달하지 않을 때
```

### `src/components/TagInput.tsx` (4건)

**정상**

```
[정상] TagInput — should 칩마다 삭제 버튼이 하나씩 있다 when tags=['React','TypeScript','Vite']로 렌더할 때
[정상] TagInput — should ['React','Vite']로 onChange가 호출된다 when 가운데 'TypeScript' 칩의 삭제 버튼을 누를 때
```

**경계**

```
[경계] TagInput — should 빈 배열로 onChange가 호출된다 when 마지막 남은 칩을 삭제할 때
[경계] TagInput — should ['React']로 onChange가 호출된다 when 'React'를 삭제한 뒤 다시 'React'를 입력하고 Enter를 누를 때
```

### `src/components/NoteEditor.tsx` (2건)

**정상**

```
[정상] NoteEditor — should 삭제한 태그가 빠진 tags로 updateNote가 호출된다 when 칩을 지우고 저장 버튼을 누를 때
[정상] NoteEditor — should 삭제했던 태그가 다시 칩으로 보인다 when 저장하지 않고 다른 노트로 갔다가 돌아올 때
```

---

## AC ↔ 시나리오 매핑

| AC                                  | 커버하는 시나리오                                                                                                                                                                                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AC-1** 평상시 × 안 보임           | `[정상] TagChip — should ... opacity-0 ... 클래스를 모두 갖는다`<br>`[예외] TagChip — should 삭제 버튼이 렌더되지 않는다`                                                                                                                                                         |
| **AC-2** hover 시 × 나타남          | `[정상] TagChip — should ... group-hover:opacity-100 ... 클래스를 모두 갖는다` (+ 실제 시각 확인은 `design-check`)                                                                                                                                                                |
| **AC-3** 키보드 포커스 접근·삭제    | `[정상] TagChip — should ... focus-visible:opacity-100 ... 클래스를 모두 갖는다`<br>`[경계] TagChip — should 삭제 버튼이 포커스를 받는다`<br>`[경계] TagChip — should onRemove가 호출된다 when ... Enter ...`<br>`[경계] TagChip — should onRemove가 호출된다 when ... Space ...` |
| **AC-4** 해당 태그만 제거·순서 유지 | `removeTag` 12건 전부<br>`[정상] TagInput — should ['React','Vite']로 onChange가 호출된다`                                                                                                                                                                                        |
| **AC-5** 저장해야 서버 반영         | `[정상] NoteEditor — should 삭제한 태그가 빠진 tags로 updateNote가 호출된다`<br>`[정상] NoteEditor — should 삭제했던 태그가 다시 칩으로 보인다`                                                                                                                                   |

모든 AC가 최소 1건 이상 커버된다.

### 어떤 AC에도 속하지 않는 시나리오

| 시나리오                                                         | 왜 필요한가                                                                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `[정상] removeTag — should 원본 배열이 변경되지 않는다`          | ADR-004가 못박은 순수함수 계약(불변성). AC가 아니라 시그니처에서 나온다                                |
| `[정상/예외] removeTag — 같은 참조 / 새 참조 반환`               | "변경이 없으면 같은 참조" 규약. `TagInput`이 `next !== tags`로 불필요한 `onChange`를 걸러내는 근거     |
| `[경계] TagInput — 삭제한 뒤 같은 이름을 다시 입력하면 추가된다` | `removeTag` 이후 `hasTag` 판정이 깨끗이 풀렸는지 확인. 두 함수의 상호작용은 각 단위 테스트가 못 잡는다 |
| `[정상] TagInput — 칩마다 삭제 버튼이 하나씩 있다`               | `TagChip`에 `onRemove`를 실제로 내려주는지 — 연결 누락은 단위 테스트가 못 잡는 대표 결함               |

---

## GREEN 진행 상황

- [x] `src/lib/tags.ts` — `removeTag` 12건
- [x] `src/components/TagChip.tsx` — 7건 (기존 라벨 테스트 1건 포함 8/8)
- [x] `src/components/TagInput.tsx` — 4건
- [x] `src/components/NoteEditor.tsx` — 2건 (**구현 수정 없이 통과**)

### 구현 요약

| 파일           | 변경                                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `tags.ts`      | `removeTag` 추가 — `normalizeTag` → `hasTag` 게이트 2개로 무변경 시 같은 참조를 먼저 반환하고, 통과할 때만 `filter`로 새 배열을 만든다 |
| `TagChip.tsx`  | `onRemove?: () => void` 추가, 있을 때만 × 버튼 렌더. 클래스는 `patterns/chip.md` §2를 그대로 옮겼다                                    |
| `TagInput.tsx` | `onRemove={() => onChange(removeTag(tags, tag))}` 연결 한 줄 + import 확장                                                             |
| `NoteEditor`   | **변경 없음** — `onChange={setTags}`와 저장 경로가 이미 있어 AC-5가 그대로 만족된다                                                    |

### 커버리지 (이번 이슈가 건드린 파일)

`tags.ts` · `TagChip.tsx` · `TagInput.tsx` 모두 100%. `NoteEditor.tsx`는 89.77%이고 미커버는 두 곳인데 **둘 다 이번 이슈 범위 밖**이다.

- 49행 — 저장 실패 `catch`의 `console.error`. 뮤테이션 실패 경로는 TAG-01·02 어느 시나리오에도 없다.
- 57–65행 — "노트를 선택하거나 새 노트를 만드세요" 미선택 early return.

## AC 검증 (`ac-verifier`, 2026-08-12)

GREEN 직후 `ac-verifier` 에이전트로 독립 검증했다. 최초 판정은 **✅ 1 / ⚠️ 4 / ❌ 0**이었고, 그중 AC-3을 이번에 메웠다.

| AC                      | 최초 판정 | 현재 | 비고                                         |
| ----------------------- | --------- | ---- | -------------------------------------------- |
| AC-1 평상시 × 숨김      | ⚠️        | ⚠️   | 클래스 계약 단언만 — 아래 "AC-2의 한계" 참조 |
| AC-2 hover 노출         | ⚠️        | ⚠️   | 동일                                         |
| AC-3 키보드 접근        | ⚠️        | ✅   | **Space 시나리오 추가로 해소**               |
| AC-4 해당 태그만 제거   | ✅        | ✅   | 도메인 12건 + 연결 1건                       |
| AC-5 저장해야 서버 반영 | ⚠️        | ⚠️   | 후반부 미검증 — 아래 "보류" 참조             |

### AC-3 보완 기록

Space 테스트는 네이티브 `<button>` 구현이 이미 있어 **RED를 만들 수 없다**. 대신 구현을 일시적으로 `<span role="button" onKeyDown={Enter만}>`으로 바꿔 돌려 **Enter는 통과하고 Space만 실패하는 것**을 확인한 뒤 되돌렸다. 이 테스트가 무엇을 가르는지 증명한 기록이다.

## 보류 — 이번 이슈에서 메우지 않은 것

### AC-5 후반부: "저장 후 서버 반영"이 검증되지 않는다

AC-5는 두 명제다.

- **① 저장 전엔 미반영** — `NoteEditor.test.tsx`가 직접 검증한다(다른 노트로 갔다 돌아오면 태그가 복원되고 `updateNote`가 호출되지 않는다).
- **② 저장 후엔 반영** — **미검증.** `NoteEditor.test.tsx`는 `useNotes`를 통째로 mock하므로 `updateNote`가 올바른 인자로 불렸는지까지만 보고, 그 뒤 `NotesContext`가 `setNotes`로 로컬 배열을 갱신하는지는 통과하지 않는다. `src/context/`와 `src/api/`에는 테스트 파일이 존재하지 않는다.

즉 "삭제 → 저장 → 다시 열면 사라져 있다"의 마지막 고리는 코드를 읽고 믿는 수준이다. **이 갭은 TAG-01에도 이미 있었고 태그 기능 전반의 저장 경로에 걸쳐 있으므로**, TAG-02의 슬라이스 안에서 메우지 않고 별도 이슈 후보로 남긴다. `NotesContext`를 fetch mock과 함께 검증하는 테스트가 필요하다.

## AC-2의 한계 (기록)

**hover로 × 가 실제로 드러나는 것은 자동 테스트가 증명하지 못한다.** 검증하는 것은 "정본이 지정한 클래스가 붙어 있다"까지이고, Tailwind가 그 클래스를 의도한 CSS로 컴파일하는지와 실제 마우스 hover 시 시각적으로 드러나는지는 범위 밖이다. 브라우저에서 한 번 눈으로 확인하는 절차를 GREEN 이후에 남긴다.
