# Token — Typography

값만 담는다. 위계 구성 규칙은 [rules/typography.md](../rules/typography.md).

폰트는 **Inter 하나**. `--font-sans` 단일 토큰으로 운용한다.

## 스케일

| 이름      | 크기 | 굵기 | 행간 | 자간    | 사용처                                   |
| --------- | ---- | ---- | ---- | ------- | ---------------------------------------- |
| `h1`      | 64px | 600  | 1.1  | −0.02em | 페이지 최상위 타이틀 (한 화면에 1개)     |
| `h2`      | 40px | 500  | 1.2  | −0.01em | 섹션 제목                                |
| `h3`      | 24px | 500  | 1.3  | —       | 카드 제목, 노트 제목                     |
| `body-lg` | 16px | 400  | 1.6  | —       | 기본 본문, 노트 내용                     |
| `body-sm` | 14px | 400  | 1.6  | —       | 보조 설명, 리스트 미리보기, 빈 상태 문구 |
| `caption` | 12px | 500  | 1.4  | +0.02em | 섹션 라벨, 타임스탬프, 태그, 메타데이터  |
| `button`  | 14px | 500  | 1    | —       | 모든 버튼 레이블                         |

`caption`은 영문 라벨일 때 **uppercase**와 함께 쓴다. 한국어 라벨에는 uppercase가 적용되지 않으므로
자간 확대와 색(`on-surface-variant`)만으로 구분한다.

## `@theme` 선언

`--text-*` 토큰을 선언하면 `text-<name>` 유틸리티가 생성된다.

```css
@theme {
  --font-sans: 'Inter', system-ui, sans-serif;

  --text-h1: 4rem;
  --text-h1--line-height: 1.1;
  --text-h1--font-weight: 600;
  --text-h1--letter-spacing: -0.02em;

  --text-h3: 1.5rem;
  --text-h3--line-height: 1.3;
  --text-h3--font-weight: 500;

  --text-caption: 0.75rem;
  --text-caption--line-height: 1.4;
  --text-caption--font-weight: 500;
  --text-caption--letter-spacing: 0.02em;
  /* h2 / body-lg / body-sm / button 도 동일 패턴 */
}
```

<!-- prettier-ignore -->
```tsx
<h3 className="text-h3 text-on-surface">노트 제목</h3>
<p className="text-body-sm text-on-surface-variant">두 시간 전 수정됨</p>
<p className="text-caption uppercase text-on-surface-variant">새 노트</p>
```

## 토큰이 없는 동안의 대응값

`--text-*` 토큰이 아직 선언되지 않았으므로, 현재 코드에서는 유틸리티 조합으로 같은 값을 만든다.

| 스케일    | 현재 쓸 조합                                         |
| --------- | ---------------------------------------------------- |
| `h3`      | `text-2xl font-medium leading-tight`                 |
| `body-lg` | `text-base leading-relaxed`                          |
| `body-sm` | `text-sm leading-relaxed`                            |
| `caption` | `text-xs font-medium tracking-[0.02em]` (+uppercase) |
| `button`  | `text-sm font-medium leading-none`                   |

## 현재 코드 상태

본문 폰트가 Inter가 아니라 **Pretendard Variable**이고, Auralis에 없는 장식 폰트
**Boogaloo**(`--font-display`)가 추가로 존재한다. 둘 다 `index.html`에서 CDN 로드된다.
한국어 UI 특성상 단순 교체가 아니므로 지금은 유지한다 — [migration.md](../migration.md) 참고.
