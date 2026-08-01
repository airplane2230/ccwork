---
description: 변경된 컴포넌트를 디자인 시스템(Auralis) 기준으로 점검한다
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(node .claude/hooks/design-lint.mjs:*), Read, Grep, Glob
---

변경된 컴포넌트가 디자인 시스템을 지키는지 점검한다. **자동으로 고치지 않는다** — 보고만 한다.

## 0. 스킬 호출 (필수)

먼저 Skill 도구로 **`design-system`**을 호출한다. 판정 기준을 기억이나 추측이 아니라 정본에서
가져오기 위한 것이며, 건너뛰지 않는다.

## 1. 대상 파일 수집

```
git diff --name-only HEAD
git status --porcelain
```

둘을 합쳐 `src/` 아래 `.tsx` 파일만 남긴다. 변경분이 없으면 그렇게 보고하고 끝낸다.
사용자가 인자로 파일·디렉터리를 지정했으면(`$ARGUMENTS`) 그것을 대상으로 삼는다.

## 2. 기계 검사

```
node .claude/hooks/design-lint.mjs <파일...>
```

Tailwind 기본 팔레트, raw hex, 기본 그림자, 버튼 radius를 잡아낸다.

## 3. 눈으로 볼 항목

기계가 못 잡는 것들이다. `docs/design-system/rules/checklist.md`를 읽고 대상 파일을 검토한다.

- **여백** — 8px 배수를 벗어난 값(`gap-3`, `p-5`, `mt-1.5`), 카드 패딩 32px 미만
- **깊이** — 레이어 3단계 초과 중첩, Level 2 카드에 `outline-variant` 경계선 누락,
  hover에서 그림자·`translate-y`로 들어올리기
- **색 짝짓기** — `bg-X` 위에 대응하는 `on-X`가 아닌 텍스트 색, 알파(`/40`)로 만든 즉석 위계
- **타이포** — 스케일 밖 크기, 굵기만으로 만든 위계, 메타데이터에 `caption` 미적용
- **컴포넌트** — 언더라인/fill 인풋 혼용, 컬러 글로우 포커스(`ring-*`), 전면 컬러 배너

## 4. 보고

`파일:줄 — 위반 내용 — 근거 문서` 형식으로 나열한다. 위반이 없으면 없다고 말한다.

**중요**: `docs/design-system/migration.md`에 기록된 **의도된 미전환 항목**은 위반으로 세지 말고,
따로 "알려진 미전환(고치지 않음)" 항목으로 분리해 보고한다. 현재 알려진 것:

- 버튼 `rounded-xl` (`NoteEditor.tsx`, `Layout.tsx`) — pill 미전환
- `shadow-[0_2px_12px_rgba(0,0,0,0.07)]` — ambient glow 미전환
- Pretendard / Boogaloo 폰트 — Inter 미전환

마지막에 수정 여부를 사용자에게 묻는다. 묻지 않고 고치지 않는다.
