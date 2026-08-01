# Migration — 현재 코드 → Auralis

> **이 문서는 기록용이다. 여기 적힌 작업을 임의로 실행하지 말 것.**
> 전환 시점은 강의 진행에 맞춰 별도로 결정한다. 지금은 기존 토큰과 관행을 그대로 쓴다.

## 왜 지금 전환하지 않는가

1. 현재 7개 시맨틱 토큰으로 앱 전체가 이미 일관되게 동작한다 — 깨진 것이 없다.
2. 폰트 교체(Pretendard → Inter)는 한국어 UI에서 단순 교체가 아니다. 별도 판단이 필요하다.
3. 토큰 이름을 바꾸면 모든 컴포넌트의 className을 동시에 손봐야 한다. 기능 작업과 섞이면 리뷰가 어려워진다.

## 색 토큰 대응표

| 현재 (`src/index.css`)     | 값                 | Auralis 대응                             | 비고                                       |
| -------------------------- | ------------------ | ---------------------------------------- | ------------------------------------------ |
| `--color-background`       | `hsl(0 0% 94%)`    | `surface` `#fdf8f8`                      | Auralis 쪽이 더 밝고 약간 따뜻함           |
| `--color-card`             | `hsl(0 0% 100%)`   | `surface-container-lowest` `#ffffff`     | 동일                                       |
| `--color-foreground`       | `hsl(220 35% 14%)` | `on-surface` `#1c1b1b`                   | 현재는 푸른기, Auralis는 완전 뉴트럴       |
| `--color-muted`            | `hsl(0 0% 90%)`    | `surface-container` `#f1edec`            | 근접                                       |
| `--color-muted-foreground` | `hsl(0 0% 42%)`    | `on-surface-variant` `#444748`           | 근접                                       |
| `--color-border`           | `hsl(0 0% 88%)`    | `outline-variant` `#c4c7c7`              | Auralis 쪽이 약간 진함                     |
| `--color-destructive`      | `hsl(0 84% 60%)`   | `error` `#ba1a1a`                        | Auralis 쪽이 더 깊음                       |
| (없음)                     | —                  | `surface-container-low/high/highest`     | **신규 필요** — 톤 레이어링용              |
| (없음)                     | —                  | `primary` / `on-primary`                 | **신규 필요** — 현재는 `foreground` 재활용 |
| (없음)                     | —                  | `secondary` / `tertiary` 계열            | **신규 필요**                              |
| (없음)                     | —                  | `error-container` / `on-error-container` | **신규 필요**                              |
| (없음)                     | —                  | `outline`, `inverse-*`, `*-fixed` 계열   | 신규, 우선순위 낮음                        |

## 어긋나는 항목과 전환 작업

| #   | 항목          | 현재                                  | 목표                          | 영향 범위                                  | 난이도   |
| --- | ------------- | ------------------------------------- | ----------------------------- | ------------------------------------------ | -------- |
| 1   | 버튼 radius   | `rounded-xl`                          | `rounded-full`                | `NoteEditor.tsx:97,103`, `Layout.tsx:22`   | 낮음     |
| 2   | 그림자        | `0_2px_12px_rgba(0,0,0,0.07)`         | `0_0_40px_rgba(0,0,0,0.02)`   | `NoteEditor.tsx:65`, `Layout.tsx:13`       | 낮음     |
| 3   | 간격 리듬     | `gap-3`(12px), `mt-1.5`, `mt-2`       | 8px 배수로 정렬               | `NoteEditor.tsx:93`, `NoteItem.tsx:34,37`  | 낮음     |
| 4   | 색 토큰       | 7개 시맨틱                            | M3 롤 네이밍 전체             | `index.css` + 전 컴포넌트 className        | **높음** |
| 5   | 본문 폰트     | Pretendard Variable                   | Inter                         | `index.css`, `index.html`                  | 중간     |
| 6   | 장식 폰트     | Boogaloo (`--font-display`)           | 제거 (Auralis는 단일 서체)    | `index.css`, `index.html`, `Layout.tsx:15` | 중간     |
| 7   | 타이포 토큰   | Tailwind 기본(`text-xs`/`text-xl` 등) | `--text-h1…--text-button` 7종 | `index.css` + 전 컴포넌트                  | 중간     |
| 8   | 레이아웃 토큰 | 없음 (`calc(100vh - 65px)` 하드코딩)  | `header-height` 72px 등       | `Layout.tsx:13,29`                         | 낮음     |
| 9   | 글래스        | 없음                                  | 헤더·사이드바 `backdrop-blur` | `Layout.tsx:13,31`                         | 낮음     |
| 10  | 액센트 오브   | 없음                                  | 배경 그라디언트 오브          | `Layout.tsx` 배경 레이어 신규              | 중간     |

## 접근성 미해결 (하한선 위반 — 우선순위 별도)

[rules/accessibility.md](./rules/accessibility.md)의 하한선을 현재 코드가 어기는 지점이다.
위 표의 미학적 전환 항목과 달리 **이건 취향 문제가 아니라 결함**이므로, 전환을 시작한다면
여기부터 하는 게 맞다. 그래도 **다른 작업 중에 임의로 고치지는 않는다.**

| #   | 위치                   | 현재                                      | 문제                              | 난이도 |
| --- | ---------------------- | ----------------------------------------- | --------------------------------- | ------ |
| A1  | `NoteItem.tsx:37`      | `text-[10px] text-muted-foreground/70`    | 약 **2.92:1** + 10px (하한 12px)  | 낮음   |
| A2  | `NoteItem.tsx:24`      | 삭제 버튼에 패딩 클래스 없음              | 터치 타겟 24×24px 미달            | 낮음   |
| A3  | `NoteItem.tsx:12`      | 클릭 가능한 `div`, `tabIndex`/`role` 없음 | 키보드로 접근·조작 불가           | 중간   |
| A4  | `NoteEditor.tsx:77,89` | `outline-none` + 대체 포커스 표시 없음    | 키보드 포커스 위치 소실           | 낮음   |
| A5  | `NoteEditor.tsx:77,89` | `placeholder:text-muted-foreground/50`    | 약 **2.48:1**                     | 낮음   |
| A6  | `NoteEditor.tsx:89`    | `text-foreground/70` (본문 textarea)      | 알파로 만든 위계 — 대비 저하      | 낮음   |
| A7  | 카드 경계선 전반       | `border-border` (`hsl(0 0% 88%)`)         | 약 1.4:1 — 식별 경계인데 3:1 미달 | 낮음   |

A1·A2·A4·A5·A6은 className만 바꾸면 되고 되돌리기도 쉽다. A3는 `div` → `button` 구조 변경이라
이벤트 전파(`stopPropagation`) 재검토가 필요하다. A7은 `--color-border` 값을 `#747878` 계열로
올리거나 `outline` 토큰을 새로 도입해야 하므로 색 토큰 전환(위 4번)과 함께 다루는 게 낫다.

A3·A7을 뺀 나머지는 `.claude/hooks/design-a11y.mjs`가 저장 시 자동으로 잡는다(현재 7건 검출).

## 권장 전환 순서

전환을 진행하게 된다면, 영향 범위가 좁은 것부터 독립 커밋으로 나눈다.

1. **1·2·3·8** (형태·그림자·간격·레이아웃 상수) — className만 바뀌고 토큰 추가가 없다. 되돌리기 쉽다.
2. **9·10** (글래스·오브) — 신규 추가라 기존 코드를 깨지 않는다.
3. **7** (타이포 토큰) — `@theme`에 `--text-*` 추가 후 컴포넌트를 점진 교체. 기존 유틸리티와 공존 가능.
4. **5·6** (폰트) — 한국어 렌더링 확인이 필요. Inter는 한글 글리프가 없으므로
   `'Inter', 'Pretendard Variable', sans-serif` 폴백 체인을 검토해야 한다.
5. **4** (색 토큰) — 마지막. 기존 7토큰을 Auralis 값으로 **별칭 유지**한 채 새 토큰을 추가하고,
   컴포넌트를 하나씩 옮긴 뒤 별칭을 제거하는 2단계 방식을 권장한다.

```css
/* 4번의 과도기 형태 예시 */
@theme {
  /* 신규 */
  --color-surface: #fdf8f8;
  --color-surface-container: #f1edec;
  --color-on-surface: #1c1b1b;

  /* 기존 이름 유지 (이전 완료 후 제거) */
  --color-background: var(--color-surface);
  --color-card: #ffffff;
  --color-foreground: var(--color-on-surface);
}
```

## ✅ Do

- 전환은 항목 단위로 쪼개 **독립 커밋**으로 진행한다.
- 기능 작업(예: 태그 기능)과 스타일 전환을 같은 커밋에 섞지 않는다.
- 색 토큰 전환은 별칭 → 점진 교체 → 별칭 제거의 2단계로 한다.
- 전환을 실행하면 이 문서와 [README.md](./README.md)의 "현재 코드 적용 현황" 표를 함께 갱신한다.

## ❌ Don't

- 다른 작업을 하다가 "겸사겸사" 토큰을 갈아엎지 않는다.
- 기존 7토큰을 한 번에 삭제하고 새 이름으로 전면 치환하지 않는다.
- Inter를 폴백 없이 단독 지정하지 않는다 — 한글이 깨진다.
- 이 표를 갱신하지 않은 채 코드만 바꾸지 않는다. 문서와 코드가 어긋나면 정본의 의미가 사라진다.
