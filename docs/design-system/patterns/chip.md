# Pattern — Chip

태그처럼 **짧은 라벨 하나를 담는 작은 알약**이다. 버튼 계열이므로 radius는 `rounded-full`,
글자는 `caption` 스케일을 쓴다. 구현은 `src/components/TagChip.tsx`.

용도는 두 가지뿐이고, 한 칩이 둘을 겸하지 않는다.

| 종류        | 어디에           | 동작                       |
| ----------- | ---------------- | -------------------------- |
| **필터 칩** | 사이드바 태그 바 | 클릭하면 선택/해제         |
| **삭제 칩** | 에디터 태그 입력 | hover 시 나타나는 ×로 삭제 |

## 1. 필터 칩

```tsx
<button
  type="button"
  aria-pressed={isActive}
  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium
              tracking-[0.02em] transition-colors cursor-pointer
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground
              ${
                isActive
                  ? 'bg-foreground text-card'
                  : 'bg-muted text-muted-foreground hover:bg-border hover:text-foreground'
              }`}
>
  {label}
</button>
```

- 활성 상태는 **색 반전**으로 표현한다. 톤 한 단계 차이(`muted` → `border`)는 hover 전용이며,
  선택 상태를 지기에는 대비가 부족하다 — [rules/elevation.md](../rules/elevation.md).
- 활성 여부를 시각에만 맡기지 않고 `aria-pressed`로도 알린다.

## 2. 삭제 칩

바깥을 `<span>`으로 두어 **버튼 안에 버튼이 들어가는 구조를 피한다.**

```tsx
<span
  className="group inline-flex items-center gap-2 rounded-full px-4 py-2
                 text-xs font-medium tracking-[0.02em] bg-muted text-foreground"
>
  {label}
  <button
    type="button"
    aria-label={`${label} 태그 삭제`}
    className="-m-1 rounded-full p-2 leading-none text-muted-foreground opacity-0
               transition-opacity hover:text-destructive
               focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2
               focus-visible:outline-foreground group-hover:opacity-100 cursor-pointer"
  >
    ×
  </button>
</span>
```

- ×는 평소 `opacity-0`이고 `group-hover:opacity-100`으로 드러난다.
- **`focus-visible:opacity-100`을 반드시 함께 둔다.** hover로만 나타나면 키보드 사용자는
  존재 자체를 알 수 없다 — [rules/accessibility.md](../rules/accessibility.md).
- `-m-1 p-2`로 시각 크기는 그대로 두고 히트 영역만 24px 이상으로 넓힌다.
- 아이콘이 무엇을 지우는지 `aria-label`에 태그명을 넣어 밝힌다.

## 패딩이 버튼과 다른 이유

버튼은 `px-5 py-2.5`가 하한이지만([patterns/button.md](./button.md)), 칩은 **`px-4 py-2`**(16/8px)를 쓴다.
칩은 여러 개가 한 줄에 늘어서는 것이 전제라 버튼 패딩을 그대로 쓰면 바 하나가 화면을 삼킨다.
둘 다 8px 리듬 안이고, `py-2` + `caption` 행간이면 높이가 32px라 터치 타겟 하한(24px)을 넘는다.

## 규칙

- 칩 사이 간격은 `gap-2`, 줄바꿈은 `flex-wrap`.
- 칩 안에 두 번째 라벨(개수 배지 등)을 넣지 않는다 — 라벨 하나가 칩의 정의다.
- 칩에 그림자를 쓰지 않는다.
- 태그별 색 지정은 하지 않는다. 모노크롬 시스템에서 임의 색은 그 칩만 튀게 만든다.

## ✅ Do

- `rounded-full` + `caption` 스케일.
- 활성은 색 반전(`bg-foreground text-card`).
- hover로 드러나는 컨트롤에는 `focus-visible` 대응을 짝짓는다.

## ❌ Don't

- 한 칩에 클릭 동작과 삭제 버튼을 함께 넣지 않는다(중첩 버튼).
- `rounded-lg`·각진 모서리를 쓰지 않는다.
- 톤 차이만으로 선택 상태를 표현하지 않는다.

## 현재 코드 상태

`TagChip.tsx`는 신규 컴포넌트라 처음부터 이 규칙대로 작성되어 있다. 다만 색은 Auralis 롤
네이밍(`surface-container`/`on-surface`)이 아니라 **현재 코드의 7개 시맨틱 토큰**을 쓴다 —
색 토큰 전환 전이므로 주변 컴포넌트와 맞춘 것이다([migration.md](../migration.md) 4번).
