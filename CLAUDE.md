# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 목적

React 19 + TypeScript + Vite 기반 **노트 앱 실습 프로젝트**(강의용). 노트를 생성/조회/수정/삭제(CRUD)하는 단일 화면 앱이며, 강의 진행에 따라 기능을 점진적으로 추가하는 것을 전제로 한다. (예: `src/types/note.ts`에 "tags 필드는 강의에서 추가할 것"이라는 미완성 표식이 있음 — 이런 의도된 빈칸을 임의로 채우지 말 것.)

## 명령어

```bash
npm run dev      # Vite(5173) + JSON Server(3001) 동시 실행 — 개발 시 항상 이걸 사용
npm run server   # JSON Server만 단독 실행
npm run build    # tsc 타입체크 + vite 프로덕션 빌드
npm run lint     # eslint . --fix (자동 수정 포함)
npm run format   # prettier --write .
npm test         # vitest run (1회 실행)
npm run test:watch  # vitest watch 모드
```

- 단일 테스트 실행: `npx vitest run <파일경로>` 또는 `npx vitest run -t "<테스트 이름>"`
- 앱: http://localhost:5173 / API: http://localhost:3001/notes
- **테스트 파일은 아직 없음.** 테스트 인프라(vitest + Testing Library + jsdom)는 `vite.config.ts`의 `test` 블록과 `src/test-setup.ts`로 구성되어 있어 `*.test.tsx`를 추가하면 바로 동작한다.

## 아키텍처

데이터 흐름은 **단방향 3계층**으로 엄격히 분리되어 있다:

```
api/notes.ts  →  context/NotesContext.tsx  →  components/*
(fetch 호출)      (전역 상태 + 로직)            (UI, 상태 없음)
```

- **`src/api/notes.ts`** — JSON Server에 대한 fetch 래퍼. `API_URL`은 `http://localhost:3001` 하드코딩. `createNote`/`updateNote`가 `createdAt`/`updatedAt` 타임스탬프를 클라이언트에서 생성한다. 컴포넌트는 이 파일을 직접 import하지 않는다 — 반드시 Context를 통한다.
- **`src/context/NotesContext.tsx`** — 단일 소스 오브 트루스. `notes` 배열을 들고 있으며 마운트 시 1회 `fetchNotes()` 한다. `addNote`/`editNote`/`removeNote`는 API 호출 성공 후 로컬 state를 낙관적으로 갱신(refetch 안 함). 새 데이터/뮤테이션이 필요하면 여기에 메서드를 추가하고 `useNotes()` 훅으로 소비할 것.
- **`src/components/`** — 모두 프레젠테이션/컨테이너 컴포넌트. 서버 상태는 `useNotes()`로만 접근. **선택/생성 UI 상태(`selectedNoteId`, `isCreating`)는 Context가 아니라 `App.tsx`의 `useState`에서 관리**하고 props로 내려준다 — 서버 데이터와 화면 전이 상태의 책임을 의도적으로 분리한 구조.
- **`App.tsx`** — `Layout`에 `sidebar`/`main`을 슬롯(ReactNode)으로 주입하는 조립 지점. 화면 전이 핸들러(`handleSelectNote` 등)가 여기 모여 있다.

## 데이터 모델

`Note` 타입(`src/types/note.ts`)이 프론트와 `db.json`이 공유하는 유일한 스키마. `id`는 string(JSON Server가 생성). `db.json`이 곧 DB이므로 dev 중 데이터 변경은 이 파일에 즉시 기록된다.

## 스타일링

Tailwind CSS v4(`@tailwindcss/vite` 플러그인, config 파일 없음). 색상/폰트/radius 토큰은 **`src/index.css`의 `@theme` 블록**에 정의되어 있고, 컴포넌트는 `bg-card` `text-foreground` `border-border` `text-destructive` 같은 **시맨틱 토큰 클래스만** 사용한다. 새 색을 쓰려면 raw hex/Tailwind 기본 팔레트 대신 `@theme`에 토큰을 추가하고 그 이름을 쓸 것. 폰트는 `index.html`에서 CDN(Pretendard, Boogaloo) 로드.

## 구현 패턴 (발견된 규칙 — 새 코드도 이 규칙을 따를 것)

**컴포넌트**
- `export function Name({ ... }: NameProps)` — 화살표 함수 대신 **named function 선언 + named export**. props는 구조분해.
- props 타입은 컴포넌트 바로 위에 `interface <Component>Props`로 인라인 정의(별도 types 파일로 빼지 않음).
- 로딩/에러/빈/미선택 상태는 **early return**으로 먼저 처리하고 본문 JSX를 마지막에 둔다(`NoteList`, `NoteEditor` 참조).
- 컴포넌트는 자체 데이터 패칭을 하지 않는다 — 서버 상태는 `useNotes()`, 화면 전이 상태는 props로 받는다.

**상태 관리**
- 서버 상태 = Context, 화면 전이 상태(`selectedNoteId`/`isCreating`) = `App.tsx` useState, 폼 입력값 = 해당 컴포넌트 로컬 useState(`NoteEditor`의 `title`/`content`/`saving`)로 **3분할**.
- 외부 prop과 폼 state 동기화는 `useEffect`로 처리하며, 이 경우에 한해 `// eslint-disable-line react-hooks/exhaustive-deps`를 붙인다(`NoteEditor`).
- 뮤테이션은 API 성공 후 `setNotes`로 로컬 배열만 갱신(낙관적, refetch 없음).

**API 호출**
- 모든 함수 `export async function` + 반환타입 명시(`Promise<Note>` 등). 컴포넌트는 `import * as api`로 통째 가져온다.
- 에러는 예외 없이 `if (!res.ok) throw new Error('...')` 한 줄 패턴.
- 서버에 보낼 타임스탬프(`createdAt`/`updatedAt`)는 API 레이어에서 `new Date().toISOString()`으로 생성.

**뮤테이션 네이밍**
- 뮤테이션은 API 레이어와 Context 메서드 모두 **`create`/`update`/`delete` + `Note`**로 통일(`createNote`/`updateNote`/`deleteNote`). 새 뮤테이션도 이 동사를 따른다.

**에러 처리**
- **`alert()` 사용 금지.** 에러·검증 실패는 `console.error()`로만 처리한다(`NoteEditor`의 저장 실패/제목 미입력).
- 단, 초기 `fetchNotes` 실패는 Context의 `error` state로 올려 `NoteList`가 화면에 인라인 렌더 — 이건 의도된 예외.

**네이밍**
- 콜백 prop = `on<Event>`(`onSelect`, `onDone`), 그 핸들러 구현 = `handle<Event>`(`handleSelectNote`).
- 불리언 = `is*`/동사형(`isCreating`, `isSelected`, `loading`, `saving`).
- 파일명 = 컴포넌트명과 동일한 PascalCase, 그 외(api/context/types)는 소문자.

## 일관성 없는 패턴 (새 코드 작성 시 주의 — 발견된 불일치)

1. **인자 스타일 불일치**: `createNote(title, content)`는 위치 인자, `updateNote(id, updates: Partial<Note>)`는 객체. 새 메서드 추가 시 어느 쪽을 따를지 결정 필요.
2. **에러 메시지 언어 불일치**: API 레이어 메시지는 영어(`'Failed to fetch notes'`)인데 그대로 `error`로 전파되어 한국어 UI에 영어 문구가 노출될 수 있음.
3. **export 방식 불일치**: `App.tsx`만 `export default`, 나머지 컴포넌트는 named export.

## 컨벤션

- Prettier: 세미콜론 O, 작은따옴표, `trailingComma: all`, `printWidth: 100`.
- 코드/주석/UI 텍스트는 한국어. 커밋 메시지도 한국어(`docs:`, `init:` 등 conventional prefix 사용).
