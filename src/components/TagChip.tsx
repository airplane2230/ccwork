interface TagChipProps {
  label: string;
  onRemove?: () => void;
}

export function TagChip({ label, onRemove }: TagChipProps) {
  return (
    <span className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-[0.02em] bg-muted text-foreground">
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${label} 태그 삭제`}
          className="-m-1 rounded-full p-2 leading-none text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground group-hover:opacity-100 cursor-pointer"
        >
          ×
        </button>
      )}
    </span>
  );
}
