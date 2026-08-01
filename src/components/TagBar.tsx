import { TagChip } from './TagChip';

interface TagBarProps {
  tags: string[];
  activeTag: string | null;
  onToggle: (tag: string) => void;
  onClear: () => void;
}

export function TagBar({ tags, activeTag, onToggle, onClear }: TagBarProps) {
  // 태그가 하나도 없으면 바 자체를 숨긴다 — "전체" 칩만 남으면 의미가 없다.
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <TagChip label="전체" isActive={activeTag === null} onClick={onClear} />
      {tags.map((tag) => (
        <TagChip key={tag} label={tag} isActive={activeTag === tag} onClick={() => onToggle(tag)} />
      ))}
    </div>
  );
}
