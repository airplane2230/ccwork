# Rule — Elevation & Depth

값 표는 [tokens/shape.md](../tokens/shape.md). 여기는 **판단 규칙**만 담는다.

## 원칙

깊이는 **진한 그림자로 만들지 않는다.** Auralis의 깊이는 두 가지 수단으로만 표현된다.

1. **톤 레이어링(tonal layering)** — 표면 색을 한 단계씩 바꿔 위아래를 구분한다.
2. **글래스모피즘** — 반투명 + backdrop blur로 뒤 레이어를 비친다.

그림자는 보조 수단이며, 방향성 없는 **극도로 확산된 ambient glow**로만 쓴다. 요소가 "떨어지는
그림자를 가진 물체"가 아니라 **"떠 있는 판"**처럼 보여야 한다.

## 레이어를 3단계 넘기지 않는다

`surface`(Level 0) → `surface-container`(Level 1) → 흰 카드/글래스(Level 2). 여기서 끝이다.

3단계 이상 중첩되면 레이어 관계가 읽히지 않고, 톤 차이만으로는 구분이 불가능해진다.
더 깊은 계층이 필요하다면 그건 레이아웃을 재구성하라는 신호다.

**Level 2에는 1px `outline` 경계선이 필수**다. 흰 카드가 밝은 배경에서 사라지지 않게 하는
유일한 장치이며, 그림자가 2%뿐이라 경계선이 없으면 정말로 안 보인다.

> 경계선이 **유일한 식별 수단**이므로 `outline-variant`(1.62:1)가 아니라 `outline`(4.25:1)을 쓴다.
> 식별을 책임지는 선은 3:1을 넘어야 한다 — [rules/accessibility.md](./accessibility.md).
> 카드 **안쪽**을 나누는 구분선처럼 정보를 지지 않는 선에만 `outline-variant`를 쓴다.

같은 이유로 **레이어 톤 차이만으로 선택·활성 상태를 표현하지 않는다.** `surface-container` 계열의
단계 차이는 최대 1.10:1이라 상태 표시로는 부족하다 — 경계선이나 라벨이 함께 져야 한다.

## 상태 변화는 톤으로

hover/active에서 그림자를 키우지 않는다. **톤을 한 단계 올린다.**

<!-- prettier-ignore -->
```tsx
{/* ✅ 톤으로 표현 */}
<button className="bg-surface-container transition-colors hover:bg-surface-container-high">

{/* ❌ 그림자로 표현 */}
<button className="shadow-sm transition-shadow hover:shadow-lg">
```

## 글래스를 쓸 자리

네비게이션 바, 모달 오버레이, 사이드바. 목적은 **맥락(뒤 콘텐츠)을 유지하면서 전경을 강조**하는 것이다.
뒤에 보일 것이 없는 자리에 글래스를 쓰면 그냥 흐린 배경일 뿐이다.

<!-- prettier-ignore -->
```tsx
{/* 고정 헤더 */}
<header className="sticky top-0 z-20 h-header border-b border-outline-variant
                   bg-surface/70 backdrop-blur-[20px]">
  …
</header>

{/* 모달 오버레이 */}
<div className="fixed inset-0 z-50 bg-surface/60 backdrop-blur-[40px]">…</div>
```

글래스 패널 뒤에 액센트 오브를 두면 색이 은은하게 비친다 — 이것이 팔레트의 유일한 색 사용처다
([rules/color.md](./color.md) 참고).

## ✅ Do

- 깊이를 표면 톤 단계(`surface-container` → `-high` → `-highest`)로 먼저 표현한다.
- 그림자는 `0 0 40px rgb(0 0 0 / 0.02)` 하나만 쓴다.
- 네비·오버레이에 `backdrop-blur` 20–40px를 적용하고 배경을 반투명으로 둔다.
- Level 2 카드에는 1px `outline` 경계선을 반드시 넣는다(장식용 `outline-variant`가 아니다).
- 상태 변화는 `transition-colors`로 톤을 바꿔 표현한다.

## ❌ Don't

- `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` 등 기본 그림자를 쓰지 않는다.
- y축 오프셋이 있는 방향성 그림자를 쓰지 않는다.
- 레이어를 3단계 넘게 중첩하지 않는다.
- 글래스 배경을 완전 불투명(`bg-surface`)으로 만들지 않는다 — blur가 무의미해진다.
- hover 시 그림자를 키우거나 `translate-y`로 들어올리지 않는다.
