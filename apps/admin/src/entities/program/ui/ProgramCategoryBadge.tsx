import { Badge } from '@chup/ui';

import { PROGRAM_CATEGORY_META, type ProgramCategoryType } from '../model/types';

interface ProgramCategoryBadgeProps {
  type: string | null;
}

const isProgramCategory = (type: string): type is ProgramCategoryType =>
  Object.hasOwn(PROGRAM_CATEGORY_META, type);

// 서버의 유형은 선택 입력인 자유 문자열이라 알려진 코드만 이름으로 바꾸고 나머지는 원문을 보여준다
const ProgramCategoryBadge = ({ type }: ProgramCategoryBadgeProps) => {
  const label = type?.trim();

  if (!label) return <span className="text-muted-foreground">-</span>;
  return (
    <Badge variant="outline">
      {isProgramCategory(label) ? PROGRAM_CATEGORY_META[label].label : label}
    </Badge>
  );
};

export default ProgramCategoryBadge;
