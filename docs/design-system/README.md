# Auralis Design System

노트 앱의 **디자인 정본(canonical source)**. 원본은 Stitch에서 생성한 `Auralis System` 사양이며,
이 디렉터리는 그것을 이 레포에서 실행 가능한 형태(Tailwind v4 토큰 + 컴포넌트 규칙)로 옮긴 것이다.

> **모든 스타일 작업은 `design-system` 스킬을 호출한 뒤 시작한다 — 예외 없다.** 스킬이 아래 라우팅에
> 따라 읽을 문서를 정해준다. 대부분의 작업은 [rules/checklist.md](./rules/checklist.md) 하나로 끝난다.
> 판단 기준은 "요청이 스타일 작업인가"가 아니라 **"결과물이 `className`을 건드리는가"**이다.

## 브랜드 & 스타일 철학

- **건축적 미니멀리즘** — 정밀하게 정렬된 그리드, 넉넉한 여백, 구조적 명료함.
- **조용한 지성** — UI가 주장하지 않는다. 콘텐츠(노트)가 주인공이고 UI는 배경으로 물러난다.
- **글래스모피즘** — 깊이는 진한 그림자가 아니라 톤 레이어링과 반투명 블러로 만든다.
- **떠 있는 요소** — 카드·패널은 배경 위에 얹힌 게 아니라 살짝 떠 있는 것처럼 보인다.
- **은은한 그라디언트 오브** — 유일한 색채 요소. 흐릿하게 번진 형태로 유리 패널 뒤에서만 비친다.

전체 톤은 모노크롬이다. 색으로 강조하지 않고 **여백·크기·톤 차이**로 위계를 만든다.

그리고 이 모든 뺄셈에는 바닥이 있다 — **조용함은 단계이지 소멸이 아니다.** 대비·포커스·타겟
크기·모션의 하한선은 미학의 대상이 아니다([rules/accessibility.md](./rules/accessibility.md)).

## 문서 구조 — 역할별 3층

읽는 목적이 다르면 파일도 다르다. 필요한 층만 읽는다.

| 층          | 담는 것               | 언제 읽나           |
| ----------- | --------------------- | ------------------- |
| `tokens/`   | 값(표). 산문 없음     | "이 값이 뭐지"      |
| `rules/`    | 판단 규칙 + Do/Don't  | "이 상황에 뭘 쓰지" |
| `patterns/` | 복붙 가능한 코드 조각 | "코드 어떻게 쓰지"  |

## 라우팅 — 하려는 일별로 읽을 파일

| 하려는 일                          | 읽을 파일                                                                                     |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| **아무거나 스타일 손대기 전**      | [rules/checklist.md](./rules/checklist.md) — 항상 먼저                                        |
| 색 고르기                          | [tokens/color.md](./tokens/color.md) → 애매하면 [rules/color.md](./rules/color.md)            |
| 글자 크기·굵기                     | [tokens/typography.md](./tokens/typography.md) → [rules/typography.md](./rules/typography.md) |
| 패딩·마진·gap                      | [tokens/spacing.md](./tokens/spacing.md) → [rules/layout.md](./rules/layout.md)               |
| radius·그림자                      | [tokens/shape.md](./tokens/shape.md)                                                          |
| 버튼 만들기                        | [patterns/button.md](./patterns/button.md)                                                    |
| 카드·리스트 아이템 만들기          | [patterns/card.md](./patterns/card.md)                                                        |
| 인풋·폼 만들기                     | [patterns/input.md](./patterns/input.md)                                                      |
| 태그 칩 만들기                     | [patterns/chip.md](./patterns/chip.md)                                                        |
| 레이아웃 구조 짜기                 | [rules/layout.md](./rules/layout.md)                                                          |
| 오버레이·모달·글래스               | [rules/elevation.md](./rules/elevation.md)                                                    |
| 대비·포커스·타겟 크기·모션 판단    | [rules/accessibility.md](./rules/accessibility.md)                                            |
| 현재 코드와 스펙이 다른 것 같을 때 | [migration.md](./migration.md) — **임의로 고치지 말 것**                                      |

`patterns/`에는 button·card·input·chip 4개가 있다. navigation·overlay·status는 현재 코드에 대응물이
없어 순수 스펙 상태이며, 실제로 만들 때 `rules/elevation.md`를 근거로 추가한다.

## 현재 코드 적용 현황

Auralis는 **정본**이고, 현재 코드는 아직 여기에 도달하지 않았다.

| 항목        | Auralis 사양                            | 현재 코드                                             | 상태      |
| ----------- | --------------------------------------- | ----------------------------------------------------- | --------- |
| 색 체계     | M3 롤 기반 40+ 토큰, hex                | 시맨틱 7토큰(`background`/`card`/`foreground`/…), hsl | ⚠️ 축소판 |
| 팔레트 성격 | 모노크롬 뉴트럴                         | 모노크롬 뉴트럴                                       | ✅ 일치   |
| 본문 폰트   | Inter                                   | Pretendard Variable                                   | ❌ 불일치 |
| 장식 폰트   | (없음)                                  | Boogaloo (`--font-display`)                           | ❌ 초과   |
| 캡션/라벨   | 12px / 500 / `+0.02em` / uppercase      | `text-xs font-semibold tracking-widest uppercase`     | ✅ 일치   |
| 인풋        | 미니멀 언더라인                         | 투명 인풋 + `h-px bg-border` 구분선                   | ✅ 일치   |
| 버튼        | 풀-필(`rounded-full`)                   | `rounded-xl`                                          | ❌ 불일치 |
| 카드 radius | 20–28px                                 | `rounded-3xl`(24px)                                   | ✅ 일치   |
| 카드 패딩   | 최소 32px                               | `px-8 py-8`(32px)                                     | ✅ 일치   |
| 그림자      | 0 offset / 40px blur / 2% black         | `0_2px_12px_rgba(0,0,0,0.07)`                         | ⚠️ 근접   |
| 글래스      | 네비·오버레이에 `backdrop-blur` 20–40px | 없음                                                  | ❌ 미구현 |
| 액센트 오브 | 있음                                    | 없음                                                  | ❌ 미구현 |

> **불일치 항목을 임의로 마이그레이션하지 말 것.** 전환 계획은 [migration.md](./migration.md)에 있고,
> 실행 시점은 강의 진행에 맞춰 별도로 결정한다.

## 자동화 연동

이 문서를 사람이 매번 기억하지 않아도 되도록 6개 장치가 붙어 있다.

| 장치                                     | 역할                                                            |
| ---------------------------------------- | --------------------------------------------------------------- |
| `.claude/skills/design-system/`          | 스타일 작업 시 **필수 호출** → 위 라우팅 표로 안내              |
| `CLAUDE.md` / `src/components/CLAUDE.md` | 스킬 호출 의무 + 최소 규칙을 항상/디렉터리 진입 시 주입         |
| `.claude/hooks/design-skill-gate.mjs`    | 스타일 편집 **직전** 스킬 호출 여부를 상기 (PreToolUse)         |
| `.claude/hooks/design-lint.mjs`          | tsx 저장 **직후** 색·그림자·radius 위반 경고 (PostToolUse)      |
| `.claude/hooks/design-a11y.mjs`          | tsx 저장 **직후** 대비·포커스·타겟·모션 위험 경고 (PostToolUse) |
| `/design-check`                          | 커밋 전 변경분 전체 점검 (기계 검사 + 눈으로 볼 항목)           |

> 훅은 스킬이 실제로 호출됐는지 관측할 수 없다. `design-skill-gate`는 **차단이 아니라 상기**이고,
> 실질적 강제는 스킬 `description` + `CLAUDE.md` 지시 + 저장 후 `design-lint`·`design-a11y`
> 검출의 합이다.

## ✅ Do

- 새 UI를 만들 때는 이 디렉터리의 스펙을 기준으로 값을 고른다.
- 현재 코드와 Auralis가 어긋나는 부분은 **주변 코드 관행을 따르되**, 새로 도입하는 요소는 Auralis 쪽으로 붙인다.
- 문서에 없는 값이 필요하면 문서를 먼저 갱신한다.

## ❌ Don't

- 문서를 읽지 않고 눈대중으로 값(패딩·radius·색)을 정하지 않는다.
- 스타일 작업 김에 `src/index.css`의 `@theme`을 Auralis로 갈아엎지 않는다 — 별도 결정 사항이다.
- 한 화면에만 쓰이는 일회성 스타일 예외를 만들지 않는다. 예외가 필요하면 그건 토큰이 부족하다는 신호다.
