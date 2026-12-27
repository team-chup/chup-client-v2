interface AddTagsResultType {
  tags: string[];
  error?: string;
}

interface AddTagsOptionsType {
  maxCount: number;
  maxLength: number;
}

// 쉼표로 여러 개를 한 번에 넣을 수 있다. 이미 있는 값(대소문자 무시)은 조용히 건너뛴다
export const addTags = (
  tags: string[],
  input: string,
  { maxCount, maxLength }: AddTagsOptionsType,
): AddTagsResultType => {
  const nextTags = [...tags];
  const errors = new Set<string>();

  input
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .forEach((tag) => {
      if (tag.length > maxLength) {
        errors.add(`${maxLength}자 이하로 입력해주세요.`);
        return;
      }
      if (nextTags.some((currentTag) => currentTag.toLowerCase() === tag.toLowerCase())) return;
      if (nextTags.length >= maxCount) {
        errors.add(`최대 ${maxCount}개까지 입력할 수 있어요.`);
        return;
      }
      nextTags.push(tag);
    });

  return errors.size > 0 ? { tags: nextTags, error: [...errors].join(' ') } : { tags: nextTags };
};
