# 컴포넌트 스타일 규칙

**이 디렉터리의 파일을 수정하기 전에 `design-system` 스킬을 반드시 호출한다.** `className`을 한
글자라도 건드리면 해당된다 — 기능 추가가 주목적이어도 마찬가지다. 스킬이 `docs/design-system/`의
어느 문서를 읽을지 안내한다.

아래는 스킬을 부르지 않고도 어겨선 안 되는 최소선이며, 전체 규칙이 아니다.

- 버튼은 `rounded-full`. `rounded-xl` 쓰지 말 것.
- 색은 시맨틱 토큰만. `bg-gray-*`·`text-slate-*`·`bg-[#hex]` 금지.
- 그림자는 `shadow-[0_0_40px_rgba(0,0,0,0.02)]` 하나뿐. `shadow-lg` 류 금지.
- 간격은 8px 배수(`gap-2`/`gap-4`/`p-8`). `gap-3`·`p-5` 쓰지 말 것.
- 카드 내부 패딩 32px 이상(소형 리스트 카드만 16px).

**현재 코드에는 위와 어긋나는 곳이 있다**(버튼 `rounded-xl`, 진한 그림자 등). 의도된 미전환
상태이니 다른 작업 중에 고치지 말 것 — `docs/design-system/migration.md` 참고.
