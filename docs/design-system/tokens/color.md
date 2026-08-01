# Token — Color

값만 담는다. 사용 규칙은 [rules/color.md](../rules/color.md).

## Surface — 배경과 컨테이너 계층

| 토큰                        | Hex       | 역할                                                      |
| --------------------------- | --------- | --------------------------------------------------------- |
| `surface`                   | `#fdf8f8` | 앱 기본 배경                                              |
| `surface-dim`               | `#ddd9d8` | 어둡게 눌린 배경(비활성 영역)                             |
| `surface-bright`            | `#fdf8f8` | 밝게 띄운 배경                                            |
| `surface-container-lowest`  | `#ffffff` | 가장 위로 떠오른 카드 (순백)                              |
| `surface-container-low`     | `#f7f3f2` | 낮은 단계 패널                                            |
| `surface-container`         | `#f1edec` | 기본 패널/컨테이너                                        |
| `surface-container-high`    | `#ebe7e6` | 강조된 패널 (선택 상태, hover)                            |
| `surface-container-highest` | `#e5e2e1` | 가장 눌린 컨테이너 (인풋 fill, 구분 면)                   |
| `on-surface`                | `#1c1b1b` | surface 위 본문 텍스트                                    |
| `on-surface-variant`        | `#444748` | surface 위 보조 텍스트                                    |
| `surface-variant`           | `#e5e2e1` | 변형 표면                                                 |
| `inverse-surface`           | `#313030` | 반전 표면 (토스트, 툴팁)                                  |
| `inverse-on-surface`        | `#f4f0ef` | 반전 표면 위 텍스트                                       |
| `background`                | `#fdf8f8` | = `surface`                                               |
| `on-background`             | `#1c1b1b` | = `on-surface`                                            |
| `outline`                   | `#747878` | **하중을 지는 경계선**(카드 border), 포커스 링 — 4.25:1   |
| `outline-variant`           | `#c4c7c7` | **장식 구분선**(divider) 전용 — 1.62:1, 정보를 싣지 말 것 |
| `surface-tint`              | `#5f5e5e` | 표면 위 톤 오버레이                                       |

## Primary — 주 액션

| 토큰                   | Hex       | 역할                              |
| ---------------------- | --------- | --------------------------------- |
| `primary`              | `#000000` | 주 버튼 배경, 강조 텍스트         |
| `on-primary`           | `#ffffff` | primary 위 텍스트                 |
| `primary-container`    | `#1c1b1b` | primary 계열 컨테이너             |
| `on-primary-container` | `#858383` | primary-container 위 텍스트       |
| `inverse-primary`      | `#c8c6c5` | 어두운 표면 위에서의 primary 대체 |

## Secondary — 보조 액션

| 토큰                     | Hex       | 역할                          |
| ------------------------ | --------- | ----------------------------- |
| `secondary`              | `#5e5e5e` | 보조 강조                     |
| `on-secondary`           | `#ffffff` | secondary 위 텍스트           |
| `secondary-container`    | `#e1dfdf` | 보조 버튼/칩 배경             |
| `on-secondary-container` | `#626262` | secondary-container 위 텍스트 |

## Tertiary — 3차 강조

| 토큰                    | Hex       | 역할                         |
| ----------------------- | --------- | ---------------------------- |
| `tertiary`              | `#000000` | 3차 강조                     |
| `on-tertiary`           | `#ffffff` | tertiary 위 텍스트           |
| `tertiary-container`    | `#1d1b1a` | 3차 컨테이너                 |
| `on-tertiary-container` | `#868381` | tertiary-container 위 텍스트 |

## Error — 오류·파괴적 액션

| 토큰                 | Hex       | 역할                          |
| -------------------- | --------- | ----------------------------- |
| `error`              | `#ba1a1a` | 오류 텍스트/아이콘, 삭제 액션 |
| `on-error`           | `#ffffff` | error 위 텍스트               |
| `error-container`    | `#ffdad6` | 오류 배경 (인라인 경고)       |
| `on-error-container` | `#93000a` | error-container 위 텍스트     |

## Fixed — 테마 전환에도 고정되는 페어

라이트/다크 전환과 무관하게 같은 값을 유지해야 하는 요소(브랜드 배지 등)에만 쓴다.

| 계열      | container                   | dim                             | on                             | on-variant                             |
| --------- | --------------------------- | ------------------------------- | ------------------------------ | -------------------------------------- |
| primary   | `primary-fixed` `#e5e2e1`   | `primary-fixed-dim` `#c8c6c5`   | `on-primary-fixed` `#1c1b1b`   | `on-primary-fixed-variant` `#474646`   |
| secondary | `secondary-fixed` `#e4e2e2` | `secondary-fixed-dim` `#c7c6c6` | `on-secondary-fixed` `#1b1c1c` | `on-secondary-fixed-variant` `#464747` |
| tertiary  | `tertiary-fixed` `#e6e1df`  | `tertiary-fixed-dim` `#cac6c3`  | `on-tertiary-fixed` `#1d1b1a`  | `on-tertiary-fixed-variant` `#484645`  |

## 대비 주의 (⚠️)

- **`*-container` 계열 위의 `on-*-container` 텍스트는 4.56~4.60:1로 여유가 0이다.** 컨테이너를
  조금만 어둡게 하거나 텍스트를 조금만 밝게 해도 즉시 4.5:1 아래로 떨어진다. 이 조합의 값은
  건드리지 않는다.
- **`outline-variant`(1.62:1)는 장식 전용이다.** 요소 식별을 이 선에 의존시키면 안 된다.
  하중을 지는 경계선은 `outline`(4.25:1)을 쓴다.
- 전체 측정표와 하한선 규칙은 [rules/accessibility.md](../rules/accessibility.md) 참고.

## `@theme` 선언

Tailwind v4는 config 파일 없이 `src/index.css`의 `@theme`에서 토큰을 정의한다.
`--color-<name>` 을 선언하면 `bg-<name>` `text-<name>` `border-<name>` 이 자동 생성된다.

```css
@theme {
  --color-surface: #fdf8f8;
  --color-surface-container: #f1edec;
  --color-on-surface: #1c1b1b;
  --color-on-surface-variant: #444748;
  --color-primary: #000000;
  --color-on-primary: #ffffff;
  --color-outline: #747878; /* 하중을 지는 경계선 */
  --color-outline-variant: #c4c7c7; /* 장식 구분선 전용 */
  /* ... */
}
```

## 현재 코드 상태

현재 `src/index.css`는 hsl 기반 **7개 토큰**(`background` / `card` / `foreground` / `muted` /
`muted-foreground` / `border` / `destructive`)으로 축소된 체계다. 위 토큰들은 아직 선언되어 있지 않다.
대응 관계와 전환 계획은 [migration.md](../migration.md) 참고.
