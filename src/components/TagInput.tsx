import { useState, KeyboardEvent } from 'react';
import { addTag, removeTag } from '../lib/tags';
import { TagChip } from './TagChip';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: TagInputProps) {
  const [draft, setDraft] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    // 폼 제출·조합 중(한글 IME) 확정은 태그 추가로 보지 않는다.
    e.preventDefault();
    if (e.nativeEvent.isComposing) return;

    onChange(addTag(tags, draft));
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium tracking-[0.02em] text-muted-foreground">태그</p>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <TagChip key={tag} label={tag} onRemove={() => onChange(removeTag(tags, tag))} />
          ))}
        </div>
      )}

      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="태그 입력 후 Enter"
        className="w-full rounded-lg bg-muted px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
    </div>
  );
}
