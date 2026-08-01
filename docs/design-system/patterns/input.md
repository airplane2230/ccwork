# Pattern — Input

형태는 **두 가지뿐**이고, 한 화면에서 섞어 쓰지 않는다.

| 형태            | 언제                                       | radius            |
| --------------- | ------------------------------------------ | ----------------- |
| 미니멀 언더라인 | 콘텐츠 자체를 입력할 때 (에디터 제목·본문) | 없음              |
| 서브틀 fill     | 폼 필드일 때 (검색, 설정)                  | `rounded-lg`(8px) |

인풋은 카드와 달리 **큰 곡률을 쓰지 않는다.** 8px가 상한이다.

## 1. 미니멀 언더라인

콘텐츠 입력란은 UI가 아니라 종이처럼 보여야 한다. 배경·테두리 없이 하단 선만 둔다.

```tsx
<input
  type="text"
  placeholder="제목"
  className="w-full border-0 border-b border-outline bg-transparent pb-2
             text-h3 text-on-surface outline-none placeholder:text-on-surface-variant
             focus-visible:border-primary focus-visible:outline-2
             focus-visible:outline-offset-2 focus-visible:outline-primary"
/>
```

본문(textarea)은 선조차 없이 둔다.

```tsx
<textarea
  rows={14}
  placeholder="내용을 입력하세요..."
  className="w-full resize-none border-0 bg-transparent text-body-lg text-on-surface
             outline-none placeholder:text-on-surface-variant
             focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
/>
```

## 2. 서브틀 fill

```tsx
<input
  type="search"
  placeholder="검색"
  className="w-full rounded-lg bg-surface-container px-4 py-2.5 text-body-sm
             text-on-surface outline-none placeholder:text-on-surface-variant
             focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
/>
```

## 포커스

`outline-none`으로 브라우저 기본 포커스를 지웠다면 **반드시 대체 표시를 준다.** 1px 선 색만
바꾸는 것으로는 부족하다 — 굵기나 오프셋이 함께 변해야 알아챈다.

```
focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
```

- `focus`가 아니라 **`focus-visible`** — 마우스 클릭 시에는 링이 뜨지 않는다.
- `primary`(#000000, 21:1)라 어떤 표면 위에서도 안전하다.
- 컬러 글로우 링(`ring-2 ring-blue-500`)을 쓰지 않는다 — 모노크롬 시스템에 없는 색이 튀어나온다.

상세는 [rules/accessibility.md](../rules/accessibility.md#포커스-가시성).

## 규칙

- **placeholder에 알파를 쓰지 않는다.** `on-surface-variant`를 그대로 쓴다(8.91:1).
  `/50`을 붙이면 2.48:1로 떨어져 4.5:1 하한선을 어긴다. 실제 입력값은 `on-surface`(16.33:1)라
  알파 없이도 위계는 유지된다.
- 라벨이 필요하면 `caption` 스케일로 인풋 위에 둔다. floating label을 쓰지 않는다.
- 검증 실패는 경계선을 `error`로 바꾸고, 메시지를 `caption text-error`로 아래에 붙인다.
  `alert()`을 쓰지 않는다 (프로젝트 전역 규칙).

## ✅ Do

- 콘텐츠 입력은 언더라인, 폼 필드는 fill — 한 화면에 하나의 형태만.
- 포커스는 1px `primary` 경계선.
- fill 인풋 radius는 `rounded-lg`(8px).

## ❌ Don't

- 언더라인 인풋과 fill 인풋을 같은 폼에서 섞지 않는다.
- 인풋에 `rounded-2xl` 이상의 큰 곡률을 쓰지 않는다.
- `ring-*` 컬러 글로우 포커스를 쓰지 않는다.
- floating label을 쓰지 않는다.

## 현재 코드 상태

`NoteEditor.tsx:72-90`의 제목·본문 입력이 **이미 언더라인 패턴과 일치**한다(투명 배경 +
`h-px bg-border` 구분선). 포커스 표시가 없는 점만 다르다.
