interface TagChipProps {
  label: string;
}

export function TagChip({ label }: TagChipProps) {
  return (
    <span className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-[0.02em] bg-muted text-foreground">
      {label}
    </span>
  );
}
