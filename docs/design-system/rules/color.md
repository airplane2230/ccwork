# Rule — Color

값 표는 [tokens/color.md](../tokens/color.md). 여기는 **판단 규칙**만 담는다.

## 원칙

팔레트는 **차갑고 부드러운 뉴트럴**로만 구성된다. 석회암·브러시드 알루미늄 같은 고급 건축 재료의
질감을 흉내 낸 것이며, 가독성과 전문성을 최우선으로 한다.

위계는 색상(hue)이 아니라 **명도 차이**로 만든다. `surface-container` 계열의 5단계가 그 역할을 한다.
"이걸 강조하려면 무슨 색을 쓰지"가 아니라 "몇 단계 올릴까"로 생각한다.

## `on-X` 짝짓기

M3 롤 네이밍의 핵심은 **`X` 위에는 항상 `on-X`를 올린다**는 것이다.

```
surface              → on-surface / on-surface-variant
surface-container-*  → on-surface / on-surface-variant
primary              → on-primary
secondary-container  → on-secondary-container
error-container      → on-error-container
```

`bg-primary text-on-surface` 처럼 짝을 깨면 대비가 무너진다. 텍스트 색을 고를 때는 **먼저 배경
토큰을 확인**하고 대응하는 `on-` 을 쓴다.

본문과 보조 텍스트 구분은 `on-surface`(본문) / `on-surface-variant`(보조) 두 단계로만 한다.
그 이상 흐리게 하려고 `/50` 같은 알파를 쓰지 않는다. **텍스트 알파는 예외 없이 금지다** —
placeholder도 포함이다(`/50`이면 2.48:1로 4.5:1 하한선을 어긴다).
두 단계로 부족하다고 느껴지면 위계가 아니라 정보량이 문제다.

## 경계선 두 단계

역할로 나뉜다. "얼마나 진한가"가 아니라 **"이 선이 없으면 요소를 못 알아보는가"**로 고른다.

| 토큰              | 대비   | 언제                                                         |
| ----------------- | ------ | ------------------------------------------------------------ |
| `outline`         | 4.25:1 | **하중을 지는 경계** — 카드 border, 인풋 언더라인, 포커스 링 |
| `outline-variant` | 1.62:1 | **장식 구분선** — 카드 안쪽을 나누는 선 등                   |

`outline-variant`는 3:1을 못 넘으므로 **거기에 식별 정보를 실으면 안 된다**
([rules/accessibility.md](./accessibility.md)).

## 액센트 오브

액센트는 **절대 solid fill로 쓰지 않는다.** 흐릿하게 번진 그라디언트 오브(orb) 형태로만 존재하며,
유리 패널 뒤에 깔려 깊이와 움직임을 암시한다. 데이터 중심 콘텐츠를 방해하면 안 되므로 아껴서 쓴다.

<!-- prettier-ignore -->
```tsx
{/* 오브는 패널보다 아래 레이어, 크게 번지게 */}
<div
  aria-hidden
  className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full
             bg-gradient-to-br from-secondary-container to-tertiary-fixed opacity-40 blur-3xl"
/>
```

조건: `blur-3xl` 이상 · `opacity` 50% 이하 · `pointer-events-none` · `aria-hidden` ·
글래스 패널보다 **아래** 레이어. 한 화면에 2개를 넘기지 않는다.

## 오류 표현

- 삭제·오류는 `error` 계열로만.
- 인라인 경고는 `error-container` 배경 + `on-error-container` 텍스트.
- **전면 배너는 금지.** 상태는 dot 인디케이터로 ([patterns/](../patterns/) 참고).

## ✅ Do

- 시맨틱 토큰명만 사용한다.
- 배경 위계는 `surface-container` 5단계 순서로 올린다.
- 텍스트 색은 배경 토큰의 `on-` 짝에서 고른다.
- 액센트가 필요하면 오브 + 강한 blur + 낮은 opacity로 배경에 깐다.

## ❌ Don't

- `bg-gray-100`, `text-slate-500` 등 Tailwind 기본 팔레트를 쓰지 않는다.
- `bg-[#f1edec]` 처럼 raw hex를 인라인으로 박지 않는다.
- 액센트 색을 버튼 배경·채워진 배지 등 solid fill로 쓰지 않는다.
- `on-` 짝을 무시하고 임의 조합하지 않는다.
- 알파 값(`/40`, `/50`, `/70`)으로 텍스트 위계를 만들지 않는다 — 대비가 조용히 무너진다.
  placeholder도 예외가 아니다.
