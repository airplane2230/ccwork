# Pattern — Button

**버튼은 항상 풀-필(pill)이다.** 완전한 알약 형태가 촉각적이고 "누를 수 있음"을 즉시 읽히게 한다.
카드의 큰 곡률과 버튼의 완전한 원호가 이루는 대비가 시스템의 시각적 서명이다.

## 종류

| 종류          | 배경                           | 텍스트               |
| ------------- | ------------------------------ | -------------------- |
| **Primary**   | `primary` (검정)               | `on-primary` (흰색)  |
| **Secondary** | `surface-container`            | `on-surface`         |
| **Ghost**     | 투명                           | `on-surface-variant` |
| **Danger**    | 투명 → hover `error-container` | `error`              |

전부 `rounded-full`. 텍스트는 `button` 스케일(14px / 500 / line-height 1).

## 코드

<!-- prettier-ignore -->
```tsx
{/* Primary */}
<button className="rounded-full bg-primary px-5 py-2.5 text-button text-on-primary
                   transition-opacity hover:opacity-80 disabled:opacity-40 cursor-pointer">
  저장
</button>

{/* Secondary */}
<button className="rounded-full bg-surface-container px-5 py-2.5 text-button text-on-surface
                   transition-colors hover:bg-surface-container-high cursor-pointer">
  취소
</button>

{/* Ghost */}
<button className="rounded-full px-5 py-2.5 text-button text-on-surface-variant
                   transition-colors hover:bg-surface-container cursor-pointer">
  더 보기
</button>

{/* Danger */}
<button className="rounded-full px-5 py-2.5 text-button text-error
                   transition-colors hover:bg-error-container cursor-pointer">
  삭제
</button>
```

## 포커스 · 터치 타겟

- 브라우저 기본 포커스를 지우지 않는다. 지웠다면 반드시 대체 표시를 준다:
  `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`
- **최소 타겟 24×24px.** 작은 텍스트 버튼은 크기를 줄이지 말고 패딩으로 히트 영역을 확보한다.

<!-- prettier-ignore -->
```tsx
{/* ❌ 글자 두 개가 곧 타겟 */}
<button className="text-xs">삭제</button>

{/* ✅ 시각 크기는 그대로, 히트 영역만 확보 */}
<button className="-m-2 rounded-full p-2 text-xs">삭제</button>
```

상세는 [rules/accessibility.md](../rules/accessibility.md).

## 규칙

- 패딩은 `px-5 py-2.5` 이상 — 알약 형태가 눌리지 않게 좌우를 넉넉히.
- 아이콘 + 텍스트일 때도 좌우 패딩을 줄이지 않는다. `gap-2`로 아이콘과 라벨을 띄운다.
- 비활성은 `disabled:opacity-40`. 색을 따로 바꾸지 않는다.
- 상태 변화는 톤 전환(`hover:bg-…`) 또는 `hover:opacity-80`. **그림자를 쓰지 않는다.**
- 로딩 중에는 라벨을 바꾼다(`저장` → `저장 중...`). 스피너를 넣지 않는다.

## ✅ Do

- `rounded-full` — 예외 없음.
- 한 화면에 Primary 버튼은 1개. 나머지는 Secondary/Ghost.
- 파괴적 액션은 Danger로, 항상 투명 배경에서 시작한다.

## ❌ Don't

- `rounded-xl` / `rounded-lg` / 각진 모서리를 쓰지 않는다.
- 좌우 패딩을 20px 아래로 줄이지 않는다.
- `shadow-*`로 눌림·떠오름을 표현하지 않는다.
- Primary를 한 화면에 여러 개 두지 않는다.

## 현재 코드 상태

`NoteEditor.tsx:97,103`과 `Layout.tsx:22`의 버튼이 **`rounded-xl`**이다. 스펙과 어긋나지만
**의도된 미전환 상태**이므로 다른 작업 중에 고치지 않는다 — [migration.md](../migration.md) 1번 항목.
