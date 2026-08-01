interface NoteSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function NoteSearch({ value, onChange }: NoteSearchProps) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="노트 검색..."
      aria-label="노트 검색"
      className="w-full rounded-lg bg-muted px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    />
  );
}
