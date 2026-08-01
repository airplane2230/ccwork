# Token — Shape & Elevation

값만 담는다. 레이어링·글래스 운용 규칙은 [rules/elevation.md](../rules/elevation.md).

## Radius

| 토큰      | 값      | Tailwind       | 적용 대상                      |
| --------- | ------- | -------------- | ------------------------------ |
| `sm`      | 0.25rem | `rounded-sm`   | 미세 요소 (구분 칩 등)         |
| `DEFAULT` | 0.5rem  | `rounded`      | 기본값                         |
| `md`      | 0.75rem | `rounded-md`   | 중간 요소                      |
| `lg`      | 1rem    | `rounded-lg`   | **인풋 fill** (8px 계열)       |
| `xl`      | 1.5rem  | `rounded-xl`   | 큰 요소                        |
| `full`    | 9999px  | `rounded-full` | **버튼 — 예외 없음**, 상태 dot |

컴포넌트별 확정값:

| 컴포넌트         | radius               |
| ---------------- | -------------------- |
| 버튼 (전 종류)   | `rounded-full`       |
| 카드 / 패널      | `rounded-3xl` (24px) |
| 소형 리스트 카드 | `rounded-2xl` (16px) |
| 인풋 (fill 형)   | `rounded-lg` (8px)   |
| 인풋 (언더라인)  | 없음                 |

카드·패널의 허용 범위는 **20–28px**이고, `rounded-3xl`(24px)이 그 기준값이다.

## Elevation — 레이어 3단계

| 레벨        | 이름    | 표면                                                    | 경계          | 그림자       |
| ----------- | ------- | ------------------------------------------------------- | ------------- | ------------ |
| **Level 0** | Base    | `surface` `#fdf8f8`                                     | 없음          | 없음         |
| **Level 1** | Panels  | `surface-container` `#f1edec`                           | 1px `outline` | 없음         |
| **Level 2** | Floated | `surface-container-lowest` `#ffffff` 또는 반투명 글래스 | 1px `outline` | ambient glow |

## Ambient Glow — 유일한 그림자

```
box-shadow: 0 0 40px rgba(0, 0, 0, 0.02);
```

- x/y 오프셋 **0** — 방향성 없음
- blur **40px** — 극도로 확산
- 불투명도 **2%** — 거의 보이지 않을 정도

```tsx
<div className="shadow-[0_0_40px_rgba(0,0,0,0.02)]">…</div>
```

## Glass — backdrop blur

| 용도          | blur | 배경 불투명도 |
| ------------- | ---- | ------------- |
| 네비게이션 바 | 20px | 70%           |
| 사이드바 패널 | 30px | 60%           |
| 모달 오버레이 | 40px | 60%           |

배경 불투명도는 **60–75%** 범위를 지킨다. 완전 불투명하면 글래스가 아니고, 40% 아래면 텍스트가 안 읽힌다.

## `@theme` 선언

```css
@theme {
  --radius: 0.5rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;

  --shadow-ambient: 0 0 40px rgb(0 0 0 / 0.02);
}
```

## 현재 코드 상태

- 카드 radius(`rounded-3xl`)와 소형 카드(`rounded-2xl`)는 이미 스펙과 일치한다.
- **버튼이 `rounded-xl`** 이다 — `rounded-full`이어야 한다.
- 그림자가 `shadow-[0_2px_12px_rgba(0,0,0,0.07)]` 로, 방향성이 있고 blur가 좁으며 3배 이상 진하다.
- 글래스(`backdrop-blur`) 사용처가 없다.

전부 의도된 미전환 상태다 — [migration.md](../migration.md) 참고.
