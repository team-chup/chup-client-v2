'use client';

import { useState } from 'react';

import { Badge, Input } from '@chup/ui';
import { X } from 'lucide-react';

import { addTags } from '../model/addTags';
import { COLLECTION_TAG_MAX_COUNT, COLLECTION_TAG_MAX_LENGTH } from '../model/schema';

interface TagInputProps {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  // 폼 검증 오류. 입력 중 생긴 오류(길이·개수 초과)보다 뒤에 보여준다
  error?: string;
}

const TagInput = ({ id, value, onChange, placeholder, error }: TagInputProps) => {
  const [input, setInput] = useState<string>('');
  const [inputError, setInputError] = useState<string>('');
  const errorMessage = inputError || error;

  const commitInput = () => {
    if (!input.trim()) return;
    const result = addTags(value, input, {
      maxCount: COLLECTION_TAG_MAX_COUNT,
      maxLength: COLLECTION_TAG_MAX_LENGTH,
    });

    if (result.tags.length !== value.length) onChange(result.tags);
    setInputError(result.error ?? '');
    setInput('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 조합을 끝내는 입력이라, 여기서 추가하면 마지막 글자가 한 번 더 들어간다
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commitInput();
      return;
    }
    if (event.key === 'Backspace' && !input && value.length > 0) onChange(value.slice(0, -1));
  };

  const handleRemove = (tag: string) => {
    onChange(value.filter((currentTag) => currentTag !== tag));
    setInputError('');
  };

  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="입력한 항목">
          {value.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary" className="gap-1 pr-1">
                {tag}
                <button
                  type="button"
                  className="hover:bg-foreground/10 rounded-sm"
                  aria-label={`${tag} 삭제`}
                  onClick={() => handleRemove(tag)}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        value={input}
        placeholder={placeholder}
        aria-invalid={!!errorMessage}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commitInput}
      />
      {errorMessage && <p className="text-destructive text-sm">{errorMessage}</p>}
    </div>
  );
};

export default TagInput;
