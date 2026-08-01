---
name: design-system
description: 이 프로젝트의 디자인 시스템(Auralis) 정본으로 안내한다. 색·타이포·여백·그림자·radius·컴포넌트 형태 등 모든 스타일 결정에 필요한 토큰 값과 Do/Don't 규칙이 docs/design-system/에 있고, 이 스킬은 그중 무엇을 읽어야 하는지 알려준다. 이 프로젝트의 모든 스타일 작업은 이 스킬을 거쳐야 하며, 호출은 선택이 아니라 필수다. 컴포넌트(.tsx)를 만들거나 고칠 때, className/Tailwind 클래스를 한 글자라도 쓰거나 바꿀 때, src/index.css의 @theme을 볼 때, "이 색/여백/radius 뭐 쓰지" 같은 판단이 필요할 때, UI를 예쁘게/일관되게 만들어달라는 요청을 받았을 때 반드시 먼저 호출한다. 사용자가 "디자인 시스템"이라는 말을 쓰지 않아도, 요청의 주목적이 스타일이 아니어도, 결과물이 className을 건드리면 항상 사용할 것.
---

# design-system

이 프로젝트의 스타일 정본은 **`docs/design-system/`** 이다. 이 스킬은 본문을 담지 않는다 —
정본은 한 벌이어야 하므로, 여기서는 **무엇을 언제 읽을지**만 알려준다.

`docs/design-system/`은 역할별 3층으로 나뉘어 있다. **필요한 층만 읽는다. 전체를 읽지 않는다.**

- `tokens/` — 값(표)만. "이 값이 뭐지"
- `rules/` — 판단 규칙 + Do/Don't. "이 상황에 뭘 쓰지"
- `patterns/` — 복붙 가능한 코드. "코드 어떻게 쓰지"

## 절대 규칙 — 파일을 안 읽고도 지킨다

이 5개는 예외가 없으므로 확인하러 갈 필요가 없다.

1. **버튼 radius는 `rounded-full`.** 예외 없음.
2. **Tailwind 기본 팔레트(`bg-gray-*`, `text-slate-*` 등)와 raw hex(`bg-[#...]`) 금지.** 시맨틱 토큰만.
3. **`shadow-sm/md/lg/xl` 금지.** 그림자는 `shadow-[0_0_40px_rgba(0,0,0,0.02)]` 하나뿐.
4. **간격은 8px 배수에서만** 고른다 (`gap-2`, `gap-4`, `p-8`). `gap-3`·`p-5`는 리듬 밖이다.
5. **카드·패널 내부 패딩은 32px 이상** (소형 리스트 카드만 16px 허용).
6. **대비 하한선**: 텍스트 4.5:1, 상호작용 요소의 경계·상태 3:1. **텍스트 알파(`/40`·`/50`) 금지**,
   `outline-none`을 썼으면 `focus-visible:` 대체 표시 필수. 미학보다 우선한다.

## 라우팅

| 하려는 일                       | 읽을 파일                                               |
| ------------------------------- | ------------------------------------------------------- |
| **아무거나 스타일 손대기 전**   | `docs/design-system/rules/checklist.md` — **항상 먼저** |
| 색 고르기                       | `tokens/color.md` → 애매하면 `rules/color.md`           |
| 글자 크기·굵기·위계             | `tokens/typography.md` → `rules/typography.md`          |
| 패딩·마진·gap                   | `tokens/spacing.md` → `rules/layout.md`                 |
| radius·그림자·글래스 값         | `tokens/shape.md`                                       |
| 버튼 만들기                     | `patterns/button.md`                                    |
| 카드·리스트 아이템 만들기       | `patterns/card.md`                                      |
| 인풋·폼 만들기                  | `patterns/input.md`                                     |
| 태그 칩 만들기                  | `patterns/chip.md`                                      |
| 레이아웃 구조·그리드 짜기       | `rules/layout.md`                                       |
| 오버레이·모달·사이드바(글래스)  | `rules/elevation.md`                                    |
| 대비·포커스·타겟 크기·모션      | `rules/accessibility.md`                                |
| 현재 코드가 스펙과 달라 보일 때 | `migration.md` — **임의로 고치지 말 것**                |

경로는 전부 `docs/design-system/` 기준이다. 전체 지도가 필요하면 `docs/design-system/README.md`.

`patterns/`에는 button·card·input·chip 4개가 있다. navigation·overlay·status 컴포넌트를 새로 만들
때는 `rules/elevation.md`와 `tokens/` 값을 근거로 만들고, 완성되면 `patterns/`에 파일을 추가한다.

## 판단이 갈릴 때

- **현재 코드가 Auralis와 다른 부분(버튼 `rounded-xl`, 진한 그림자, Pretendard 폰트)을 발견해도
  그 김에 고치지 않는다.** `migration.md`에 기록된 의도적 미전환 상태이며, 전환 시점은 사용자가
  따로 정한다. 발견하면 고치는 대신 언급만 한다.
- **신규 UI는 Auralis 기준, 기존 UI 수정은 주변 코드 관행 기준.** 기존 컴포넌트에 한 요소만
  Auralis로 바꾸면 그 화면만 어긋나 보인다.
- 문서에 없는 값이 필요하면 즉석에서 만들지 말고, 해당 `tokens/` 파일에 먼저 추가한 뒤 그 이름을 쓴다.
- 규칙과 사용자 지시가 충돌하면 **사용자 지시가 우선**이다. 다만 어떤 규칙에서 벗어나는지 한 줄로 알린다.

## 문서를 고칠 때

- 값은 `tokens/`에만, 규칙은 `rules/`에만, 코드는 `patterns/`에만 둔다. 같은 내용을 두 층에 쓰지 않는다.
- `rules/checklist.md`는 다른 문서의 **요약**이다. 여기에만 있는 규칙을 만들지 않는다.
- 코드와 스펙의 차이를 새로 발견하면 `migration.md`의 표에 행을 추가하고,
  `README.md`의 "현재 코드 적용 현황"도 함께 갱신한다.
