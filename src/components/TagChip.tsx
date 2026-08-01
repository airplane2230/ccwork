/**
 * 칩 공통 형태 — radius는 버튼 계열이므로 rounded-full, 타이포는 caption 스케일.
 * 패딩(`px-4 py-2`)은 정적 분석이 보이도록 각 분기의 className에 직접 쓴다.
 */
const CHIP_BASE =
  'inline-flex items-center gap-2 rounded-full text-xs font-medium tracking-[0.02em] transition-colors';

interface TagChipProps {
  label: string;
  /** 필터 칩일 때 활성 여부 */
  isActive?: boolean;
  /** 주면 클릭 가능한 필터 칩이 된다 */
  onClick?: () => void;
  /** 주면 삭제 가능한 칩(에디터용)이 된다 — onClick과 함께 쓰지 않는다 */
  onRemove?: () => void;
}

export function TagChip({ label, isActive = false, onClick, onRemove }: TagChipProps) {
  // 삭제 가능한 칩 — 중첩 버튼을 피하려고 바깥은 span으로 둔다.
  if (onRemove) {
    return (
      <span className={`${CHIP_BASE} px-4 py-2 group bg-muted text-foreground`}>
        {label}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${label} 태그 삭제`}
          className="-m-1 rounded-full p-2 leading-none text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground group-hover:opacity-100 cursor-pointer"
        >
          ×
        </button>
      </span>
    );
  }

  // 필터 칩
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`${CHIP_BASE} px-4 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
        isActive
          ? 'bg-foreground text-card'
          : 'bg-muted text-muted-foreground hover:bg-border hover:text-foreground'
      }`}
    >
      {label}
    </button>
  );
}
