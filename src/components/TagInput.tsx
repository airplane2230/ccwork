import { useState, KeyboardEvent } from 'react';
import { addTag, removeTag } from '../lib/tags';
import { TagChip } from './TagChip';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: TagInputProps) {
  const [value, setValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    // 한글 조합 확정 Enter가 태그 추가로 새어 들어가지 않게 막는다
    if (e.nativeEvent.isComposing) return;

    e.preventDefault();
    const next = addTag(tags, value);
    // 공백만 입력했거나 이미 있는 태그면 addTag가 같은 배열을 그대로 돌려준다
    if (next !== tags) onChange(next);
    setValue('');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <TagChip key={tag} label={tag} onRemove={() => onChange(removeTag(tags, tag))} />
      ))}
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="태그 추가"
        className="flex-1 min-w-32 bg-transparent border-none outline-none text-xs tracking-[0.02em] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
    </div>
  );
}
