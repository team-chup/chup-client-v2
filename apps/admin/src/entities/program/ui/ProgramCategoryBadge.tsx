import { Badge } from '@chup/ui';

import { PROGRAM_CATEGORY_META, type ProgramCategoryType } from '../model/types';

interface ProgramCategoryBadgeProps {
  type: ProgramCategoryType;
}

// 응답 형태가 가정한 계약이라 모르는 유형이 와도 목록이 깨지지 않도록 원문을 보여준다
const ProgramCategoryBadge = ({ type }: ProgramCategoryBadgeProps) => (
  <Badge variant="outline">
    {(PROGRAM_CATEGORY_META[type] as { label: string } | undefined)?.label ?? type}
  </Badge>
);

export default ProgramCategoryBadge;
