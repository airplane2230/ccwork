# Pattern — Card

카드는 배경 위에 **떠 있는 판**이다. 큰 곡률(20–28px)이 기술적인 인상을 부드럽게 만든다.

## 스펙

| 항목      | 값                                                       |
| --------- | -------------------------------------------------------- |
| radius    | `rounded-3xl` (24px) — 소형 리스트 카드는 `rounded-2xl`  |
| 배경      | `surface-container-lowest` (흰색)                        |
| 경계선    | 1px `outline` — **필수** (장식용 `outline-variant` 아님) |
| 내부 패딩 | 최소 32px(`p-8`), 여유 있으면 48px(`p-12`)               |
| 그림자    | `shadow-[0_0_40px_rgba(0,0,0,0.02)]`                     |

경계선이 필수인 이유: 그림자가 2%뿐이라 없으면 흰 카드가 밝은 배경에서 사라진다.

## 코드

<!-- prettier-ignore -->
```tsx
{/* 기본 카드 */}
<article className="rounded-3xl border border-outline bg-surface-container-lowest
                    p-8 shadow-[0_0_40px_rgba(0,0,0,0.02)]">
  …
</article>
```

<!-- prettier-ignore -->
```tsx
{/* 소형 리스트 아이템 — 밀도가 필요한 자리 */}
<li className="cursor-pointer rounded-2xl border border-outline bg-surface-container-lowest
               p-4 transition-colors hover:bg-surface-container">
  <h3 className="text-body-sm text-on-surface">제목</h3>
  <p className="mt-2 text-caption text-on-surface-variant">메타데이터</p>
</li>
```

## 규칙

- 선택/hover 상태는 **톤 전환**으로. `hover:bg-surface-container`, 선택 시
  `bg-surface-container-high` + `border-outline`.
- 카드 안에 카드를 넣지 않는다 — Level 2가 최대 깊이다([rules/elevation.md](../rules/elevation.md)).
- 카드 내부 요소 간격은 8px 배수로. 제목↔메타데이터는 `mt-2`(8px), 섹션 구분은 `mt-6`(24px).
- 소형 카드는 패딩 16px까지 허용하지만, 그 아래로는 내리지 않는다.

## ✅ Do

- radius는 `rounded-3xl`, 소형만 `rounded-2xl`.
- 1px `outline` 경계선을 반드시 넣는다 — 카드를 식별하는 유일한 수단이라 3:1을 넘어야 한다.
- 내부 패딩 32px 이상(소형 카드는 16px).
- 상태 변화는 `transition-colors` + 톤 전환.

## ❌ Don't

- 패딩을 16px 아래로 내리지 않는다.
- 카드를 중첩하지 않는다.
- hover에 `shadow-lg`나 `translate-y`를 쓰지 않는다.
- 경계선을 생략하지 않는다.

## 현재 코드 상태

- `NoteEditor.tsx:65`의 에디터 카드는 radius·패딩·경계선이 **이미 스펙과 일치**한다.
  그림자만 `shadow-[0_2px_12px_rgba(0,0,0,0.07)]`로 다르다.
- `NoteItem.tsx:14`의 리스트 카드(`rounded-2xl p-4 border`)도 소형 카드 허용 범위 안이다.

그림자 값 교체는 [migration.md](../migration.md) 2번 항목 — 지금 고치지 않는다.
