# 디자인 시스템 체크리스트

**스타일 작업 전 이 파일만 읽으면 대부분 끝난다.** 더 필요할 때만 각 항목의 → 링크를 따라간다.

## 색

- ✅ 시맨틱 토큰명만 (`bg-surface-container`, `text-on-surface-variant`)
- ✅ `X` 위에는 항상 `on-X` (`bg-primary text-on-primary`)
- ✅ 배경 위계는 `surface` → `-container-low` → `-container` → `-high` → `-highest` 순
- ❌ Tailwind 기본 팔레트 (`bg-gray-100`, `text-slate-500`)
- ❌ raw hex 인라인 (`bg-[#f1edec]`)
- ❌ 액센트를 solid fill로 — 오브(blur) 형태로만
  → [tokens/color.md](../tokens/color.md) · [rules/color.md](./color.md)

## 타이포

- ✅ 7개 스케일(`h1`/`h2`/`h3`/`body-lg`/`body-sm`/`caption`/`button`) 중 하나에 매핑
- ✅ 메타데이터(수정 시각, 태그, 섹션 라벨)는 전부 `caption`
- ✅ 헤드라인은 음수 자간, 캡션은 양수 자간
- ❌ 스케일 밖 크기 (`text-lg`, `text-[15px]`)
- ❌ 굵기만 올려서 위계 만들기
- ❌ 장식용 세컨더리 서체 추가
  → [tokens/typography.md](../tokens/typography.md) · [rules/typography.md](./typography.md)

## 여백

- ✅ 모든 간격은 8px 배수 (`gap-2`, `gap-4`, `p-8`)
- ✅ 카드·패널 내부 패딩 **32px 이상** (`p-8`, 여유 있으면 `p-12`)
- ✅ 주요 섹션 사이는 인접 요소 간격의 2배 이상
- ❌ 리듬 밖 값 (`gap-3`, `p-5`, `mt-[13px]`)
- ❌ 패널 패딩을 16px 이하로 축소
- ❌ 여백 부족을 폰트 축소로 해결
  → [tokens/spacing.md](../tokens/spacing.md) · [rules/layout.md](./layout.md)

## 형태

- ✅ 버튼은 **예외 없이** `rounded-full`
- ✅ 카드는 `rounded-3xl`(24px), 소형 리스트 카드만 `rounded-2xl`
- ✅ 인풋 fill은 `rounded-lg`(8px)
- ❌ 버튼에 `rounded-xl` / `rounded-lg` / 각진 모서리
- ❌ 인풋에 카드급 큰 곡률
  → [tokens/shape.md](../tokens/shape.md)

## 깊이

- ✅ 깊이는 표면 톤 단계로 먼저 표현 (`surface-container` → `-high`)
- ✅ 그림자는 `shadow-[0_0_40px_rgba(0,0,0,0.02)]` 하나뿐
- ✅ Level 2 카드에는 1px `outline-variant` 경계선 필수
- ✅ 상태 변화는 `transition-colors`로 톤 전환
- ❌ `shadow-sm` / `shadow-md` / `shadow-lg` 등 기본 그림자
- ❌ y축 오프셋이 있는 방향성 그림자
- ❌ hover 시 그림자 키우기 / `translate-y`로 들어올리기
- ❌ 레이어 3단계 초과 중첩
  → [tokens/shape.md](../tokens/shape.md) · [rules/elevation.md](./elevation.md)

## 컴포넌트

- ✅ 상태 표시는 작은 dot + `caption` 라벨
- ✅ 인풋 포커스는 1px `primary` 경계선으로만
- ✅ 인터랙션 요소에 `cursor-pointer` + `transition-*`
- ❌ 화면 폭 전체를 차지하는 컬러 배너
- ❌ `ring-2 ring-blue-500` 류 컬러 글로우 포커스
- ❌ 언더라인 인풋과 fill 인풋을 같은 폼에 혼용
  → [patterns/](../patterns/)

## 접근성 (하한선 — 미학보다 우선한다)

- ✅ 본문 텍스트 **4.5:1**, 상호작용 요소의 경계·상태 **3:1**
- ✅ 카드·인풋처럼 **식별을 책임지는 경계선은 `outline`**(4.25:1)
- ✅ `outline-none`을 썼으면 `focus-visible:outline-2 outline-offset-2 outline-primary` 대체
- ✅ 터치 타겟 최소 24×24px — 작으면 `-m-2 p-2`로 히트 영역만 확보
- ✅ `animate-*`에는 `motion-reduce:animate-none`
- ❌ 텍스트 알파(`/40`, `/50`, `/70`) — placeholder도 예외 없음
- ❌ 레이어 톤 차이(최대 1.10:1)만으로 선택·활성 상태 표현
- ❌ 장식용 `outline-variant`(1.62:1)에 식별 정보 싣기
- ❌ 10px 이하 글자 — `caption`(12px)이 하한
  → [rules/accessibility.md](./accessibility.md)

## 기존 코드를 만났을 때

- ❌ **현재 코드가 위 규칙과 달라도 그 김에 고치지 않는다.** 버튼 `rounded-xl`, 진한 그림자,
  Pretendard 폰트는 전부 **의도된 미전환 상태**다.
- ✅ 신규 UI는 Auralis 기준, 기존 UI 수정은 주변 코드 관행 기준.
- ✅ 문서에 없는 값이 필요하면 즉석에서 만들지 말고 토큰을 먼저 추가한다.
  → [migration.md](../migration.md)
