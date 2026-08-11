---
name: tdd-red
description: 승인된 테스트 시나리오(docs/features/tag/issue-{N}.md)를 실패하는 테스트 코드로 옮기는 TDD의 RED 단계다. 구현은 한 줄도 쓰지 않고, 테스트를 작성해 "제대로 된 이유로 실패하는 것"까지만 확인한다. 사용자가 "/tdd-red 1"처럼 이슈 번호로 부르거나, "테스트 코드 작성 시작", "이제 테스트부터 짜자", "RED 단계 가자", "실패하는 테스트 먼저 만들어줘", "시나리오를 테스트로 옮겨줘", "TDD로 이슈 N번 시작하자"처럼 시나리오 확정 이후 구현 직전 단계를 요청하면 항상 이 스킬을 사용한다. 사용자가 스킬 이름을 몰라도, 그리고 "빨간불/레드"라는 말을 쓰지 않아도, 이슈 문서에 시나리오가 이미 있고 다음 할 일이 테스트 작성이라면 사용할 것. 반대로 테스트를 통과시키는 구현(GREEN)이나 리팩터링(REFACTOR) 단계, 아직 시나리오가 확정되지 않은 상태(그때는 test-scenarios 스킬)에는 쓰지 않는다.
---

# tdd-red

이슈 번호 하나(`$ARGUMENTS`)를 받아, 그 이슈에서 **승인된 시나리오를 실패하는 테스트 코드로 옮긴다.**
끝나는 지점은 "테스트가 다 짜였고, 전부 올바른 이유로 실패한다"이다.

## 이 스킬의 경계 — 여기서 멈춘다

- **구현 코드를 쓰지 않는다.** `src/` 아래의 구현 파일은 **읽기 전용**이다. 새로 만들지도, 고치지도, stub을 넣지도 않는다.
- **손대는 파일은 테스트 파일(`*.test.ts` / `*.test.tsx`)뿐이다.** `db.json`, `vite.config.ts`, `tsconfig.json`, `package.json`도 건드리지 않는다.
- **시나리오를 새로 만들지 않는다.** 이슈 문서에 없는 테스트를 추가하는 것은 범위 확장이다. 빠뜨린 시나리오가 보이면 코드로 옮기지 말고 사용자에게 보고한다.

왜 이렇게까지 막는가: RED 단계의 유일한 가치는 **"이 테스트가 정말로 무언가를 검증하는가"를 증명하는 것**이다. 구현이 조금이라도 먼저 존재하면 테스트가 처음부터 통과해 버리고, 그러면 그 테스트가 실제로 무엇을 잡아내는지 아무도 모르게 된다. 통과하는 것을 본 적 없는 테스트만큼이나 **실패하는 것을 본 적 없는 테스트도 신뢰할 수 없다.**

## 입력

- `$ARGUMENTS` — 이슈 번호 (예: `/tdd-red 1`)
- 번호가 없거나 여러 개면 진행하지 말고 되묻는다. `ls docs/features/tag/issue-*.md`로 후보를 보여주면 고르기 쉽다.
- `docs/features/tag/issue-{N}.md`가 없으면 **추측으로 시나리오를 지어내지 말고** 그 사실을 보고한 뒤, `test-scenarios` 스킬로 먼저 시나리오를 확정할지 물어본다.

---

## 실행 순서

### 1. 이슈 문서에서 계약을 읽는다

`docs/features/tag/issue-{N}.md`를 연다. 필요한 것은 두 절이다.

- **`## 확정 시그니처`** — 어떤 이름의 무엇을 어떤 타입으로 import할지. 테스트는 이 시그니처에 대고 쓴다.
- **`## 테스트 시나리오`** — 옮겨야 할 목록. `[정상]`/`[경계]`/`[예외]` 분류와 대상별 소제목이 그대로 파일·`describe` 구조가 된다.

`## 에러 케이스` 표와 `## 확정한 부수 결정`도 함께 읽는다. "throw하지 않고 조용히 무시한다", "같은 참조를 반환한다" 같은 항목은 **단언(assertion)을 어떻게 쓸지를 직접 결정한다** — 예컨대 "같은 참조 반환"은 `toEqual`이 아니라 `toBe`로 써야 의미가 있다.

시나리오 개수를 세어두고, 마지막에 작성한 `it()` 개수와 맞는지 대조한다.

### 2. 파일을 계획한다

시나리오의 대상별 소제목이 곧 테스트 파일이다. 위치는 **테스트 대상과 같은 디렉터리**, 이름은 `{파일명}.test.ts(x)`다.

| 대상                          | 테스트 파일                        |
| ----------------------------- | ---------------------------------- |
| `src/lib/tags.ts`             | `src/lib/tags.test.ts`             |
| `src/api/notes.ts`            | `src/api/notes.test.ts`            |
| `src/components/TagInput.tsx` | `src/components/TagInput.test.tsx` |

React를 렌더하면 `.tsx`, 순수함수만 다루면 `.ts`다. `describe`는 **함수/컴포넌트 하나**를 감싼다 — 한 파일에 함수가 여럿이면(`src/lib/tags.ts`의 `normalizeTag`·`hasTag`·`addTag`…) `describe`도 여럿이 된다.

**순수함수 파일부터 시작한다.** Provider도 DOM도 fetch mock도 필요 없어서 실패 원인이 가장 선명하고, 여기서 시그니처가 틀린 게 드러나면 컴포넌트 테스트를 쓰기 전에 바로잡을 수 있다.

### 3. 시나리오를 하나씩 옮기고, 옮길 때마다 실행한다

실행 단위는 **대상 모듈이 이미 존재하는지**로 갈린다. 목적은 "실패가 의도한 것인지 내 오타인지 구분하는 것"이고, 그 구분이 가능한 최소 단위로 돌리면 된다.

**대상 모듈이 아직 없을 때(대개 첫 슬라이스) — 파일 단위로 돌린다.**

import가 깨져 파일 전체가 collection error로 죽으므로, 22개를 하나씩 돌리든 한 번에 돌리든 출력은 `Failed to resolve import "./tags"` 한 줄로 같다. 시나리오마다 실행해도 **새 정보가 0**이면서 실행 시간만 22배가 된다.

```bash
npx vitest run src/lib/tags.test.ts
```

**대상 모듈이 이미 있을 때(함수 추가, 기존 컴포넌트 수정) — 시나리오 단위로 돌린다.**

이때는 실패 메시지가 시나리오마다 달라서 하나씩 확인하는 값이 생긴다. 몰아서 쓰면 실패가 무더기로 쏟아져 어느 것이 의도한 실패이고 어느 것이 오타인지 뒤섞인다.

```bash
npx vitest run src/lib/tags.test.ts -t "should 앞뒤 공백을 제거한 문자열을 반환한다"
```

어느 쪽이든 **파일 하나를 끝낼 때마다 그 파일 전체를 한 번 돌려** 오타로 죽은 테스트가 없는지 본다.

테스트 이름은 시나리오 문장을 그대로 옮긴다 — **`should [기대 동작] when [조건]`** 형식이다.

```
시나리오: [정상] normalizeTag — should 앞뒤 공백을 제거한 문자열을 반환한다 when 입력이 '  React  '일 때
       ↓
it("should 앞뒤 공백을 제거한 문자열을 반환한다 when 입력이 '  React  '일 때", () => { ... })
```

이름을 그대로 옮기는 이유는 **추적 가능성**이다. 테스트가 깨졌을 때 터미널의 실패 이름으로 이슈 문서의 해당 줄을 바로 찾을 수 있고, 시나리오와 테스트가 1:1이라는 것도 눈으로 검증된다. 문장을 "더 좋게" 다듬지 말 것.

`[정상]`/`[경계]`/`[예외]` 분류는 테스트 이름에 넣지 않는다. 대신 시나리오 순서를 그대로 유지하면 자연스럽게 묶여 보인다.

### 4. 실패가 "올바른 실패"인지 판정한다

실패했다고 다 좋은 게 아니다. 매번 실패 메시지를 읽고 아래로 분류한다.

| 실패 유형                                                         | 판정          | 조치                                            |
| ----------------------------------------------------------------- | ------------- | ----------------------------------------------- |
| `Failed to resolve import "../lib/tags"` (구현 파일 없음)         | ✅ 올바른 red | 그대로 둔다                                     |
| `TypeError: addTag is not a function` (파일은 있으나 함수 미구현) | ✅ 올바른 red | 그대로 둔다                                     |
| `expected 'React' to be 'react'` 같은 단언 실패                   | ✅ 올바른 red | 그대로 둔다                                     |
| `Unable to find an element by: [data-testid=...]`                 | ⚠️ 확인 필요  | 컴포넌트가 아예 없어서면 OK, 쿼리 오타면 고친다 |
| `SyntaxError`, 오타로 인한 `ReferenceError`                       | ❌ 내 실수    | 테스트 코드를 고친다                            |
| **통과했다**                                                      | ❌ 가장 나쁨  | 아래 참조                                       |

**RED 단계에서 통과하는 테스트는 실패보다 나쁜 신호다.** 검증 대상이 아직 없는데 통과했다면 그 테스트는 아무것도 검증하지 않고 있다는 뜻이다(`expect(true).toBe(true)`류의 빈 단언, 잘못된 대상, mock이 정답을 되돌려주는 구조). 통과 원인을 찾아 테스트를 고치거나, 정말 검증할 게 없으면 사용자에게 보고한다.

자주 나오는 원인 하나를 미리 알아두면 좋다: **기존 코드가 이미 값을 통째로 흘려보내는 경우.** 예컨대 `createNote`가 `JSON.stringify({ ...note, ... })`로 인자를 펼쳐 보내면 "요청 본문에 새 필드가 포함된다"는 시나리오는 구현을 한 줄도 안 고쳐도 통과한다. 이런 시나리오의 진짜 계약은 런타임이 아니라 **타입**(그 필드가 타입에 존재하는가)이고 vitest는 타입을 검사하지 않으므로, 억지로 단언을 늘리지 말고 `npm run build`의 `tsc`에 맡기고 시나리오를 지우는 편이 낫다. 아무것도 검증하지 않으면서 통과하는 테스트는 회귀를 잡아주지도 않으면서 "덮여 있다"는 착각만 만든다. 지운다면 이슈 문서에 **왜 지웠는지 한 줄**을 남긴다 — 안 그러면 다음 사람이 "빠뜨렸네" 하고 되살린다.

**구현 파일이 통째로 없으면 파일 전체가 collection error로 죽고 개별 테스트 이름이 출력되지 않는다.** 이것도 정상적인 red다. 개별 이름을 보겠다고 `src/lib/tags.ts`에 빈 stub을 만드는 것은 **경계 위반**이다 — GREEN 단계가 할 일을 미리 하는 것이고, 그 순간 "실패를 확인했다"는 사실의 의미가 사라진다.

### 5. 전체 실행으로 마무리한다

```bash
npm test
```

확인할 것:

- **모든 테스트가 실패한다.** 통과가 하나라도 있으면 4단계 기준으로 그 테스트를 다시 본다.
- **작성한 `it()` 개수 = 이슈 문서의 시나리오 개수.** 어긋나면 빠뜨렸거나 없는 걸 만든 것이다.
- 실패 이유가 전부 "구현이 없어서"로 귀결된다.

### 6. 보고

- 만든 테스트 파일 목록과 파일별 테스트 개수
- 시나리오 ↔ 테스트 개수 대조 결과
- 실패 요약(파일별 실패 유형)
- 시나리오를 옮기다 발견한 **시그니처의 빈틈**(문서에 없어서 판단이 필요했던 지점) — 있으면 임의로 정하지 말고 여기서 질문한다
- 다음 단계: GREEN(구현으로 통과시키기)을 시작하려면 무엇을 말하면 되는지

---

## 이 프로젝트에서 반드시 지킬 것

### `describe`/`it`/`expect`는 `vitest`에서 명시적으로 import한다

`vite.config.ts`에 `globals: true`가 켜져 있어 런타임에는 전역으로도 돌아간다. 그러나 **`tsconfig.json`에 `types: ["vitest/globals"]`가 없고 `include`가 `src`이므로**, 전역으로 쓰면 `npm run build`의 `tsc` 단계에서 `Cannot find name 'describe'`로 빌드가 깨진다. 테스트는 통과하는데 빌드가 죽는 상태를 만들지 말 것.

```ts
import { describe, it, expect } from 'vitest';
```

mock이 필요하면 `vi`도 같은 줄에서 가져온다.

### 사용자 상호작용은 `user-event`로 쓴다

`@testing-library/user-event` v14가 이미 설치되어 있다. `fireEvent`보다 실제 사용자 행동에 가깝다(포커스·키다운·인풋 이벤트가 실제 순서로 발생).

```ts
import userEvent from '@testing-library/user-event';

const user = userEvent.setup();
await user.type(screen.getByRole('textbox'), 'React{Enter}');
```

`@testing-library/jest-dom`이 `src/test-setup.ts`에서 로드되므로 `toBeInTheDocument()` 같은 매처를 바로 쓸 수 있다.

### IME 조합 중 Enter는 `user-event`로 재현되지 않는다

한글 조합 확정 Enter(`e.nativeEvent.isComposing`)는 jsdom에서 `user.type`으로 만들어지지 않는다. 이 시나리오만 `fireEvent.keyDown`으로 플래그를 직접 넣는다.

```ts
import { fireEvent } from '@testing-library/react';

fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
```

예외를 쓰는 이유를 테스트 위에 한 줄 주석으로 남기면, 나중에 보는 사람이 "왜 여기만 fireEvent지"로 헤매지 않는다.

### 컴포넌트는 Provider 없이 props만으로 렌더한다

`TagChip`·`TagInput`은 `useNotes()`를 모르는 제어 컴포넌트로 설계되어 있다(ADR-002). 테스트에서 `NotesProvider`로 감싸야 한다면 **설계가 어긋났다는 신호**이니 감싸지 말고 보고한다. 반대로 `NoteEditor`는 Context를 소비하므로 Provider 또는 `vi.mock('../context/NotesContext')`가 필요하다 — 어느 쪽을 쓸지는 시나리오가 검증하려는 것이 무엇인지로 정한다(뮤테이션 호출 인자를 보려면 mock이 간단하다).

### API 테스트는 `fetch`를 mock한다

`src/api/notes.ts`는 `fetch`를 직접 부른다. 실제 JSON Server(3001)에 붙지 않도록 `vi.stubGlobal('fetch', ...)` 또는 `vi.spyOn(globalThis, 'fetch')`로 가로채고, 검증 대상은 **요청 본문에 무엇이 담겼는가**다.

### 한국어 그대로, `strict` 그대로

테스트 이름·주석은 한국어다(프로젝트 컨벤션). `tsconfig`의 `strict`와 `noUnusedLocals`가 켜져 있으므로 쓰지 않는 변수를 남기지 않는다. 커밋 시 lint-staged가 `eslint --fix` + `prettier --write`를 돌리므로 포매팅에 힘을 빼지 말 것.

---

## 예시 — 시나리오에서 테스트로

**순수함수** (`src/lib/tags.test.ts`)

```ts
import { describe, it, expect } from 'vitest';
import { addTag } from './tags';

describe('addTag', () => {
  it("should 태그가 추가된 새 배열을 반환한다 when 빈 배열에 'React'를 추가할 때", () => {
    expect(addTag([], 'React')).toEqual(['React']);
  });

  // "같은 참조를 반환한다"는 결정이므로 toEqual이 아니라 toBe로 검증한다
  it('should 원본 배열을 같은 참조로 반환한다 when 입력이 공백만일 때', () => {
    const tags = ['React'];
    expect(addTag(tags, '   ')).toBe(tags);
  });
});
```

**컴포넌트** (`src/components/TagInput.test.tsx`)

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from './TagInput';

describe('TagInput', () => {
  it("should 'React' 칩이 새로 나타나고 입력창이 비워진다 when 입력창에 'React'를 치고 Enter를 누를 때", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<TagInput tags={[]} onChange={handleChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'React{Enter}');

    expect(handleChange).toHaveBeenCalledWith(['React']);
    expect(input).toHaveValue('');
  });
});
```

제어 컴포넌트라 `onChange` 호출로 검증하는 점에 주의한다. 칩이 실제로 화면에 늘어나는지는 부모가 `tags`를 다시 내려줘야 하므로, 그건 `rerender`로 확인하거나 `tags` prop을 이미 가진 상태에서 렌더해 검증한다.
