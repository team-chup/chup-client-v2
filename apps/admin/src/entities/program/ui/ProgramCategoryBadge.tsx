import { Badge } from '@chup/ui';

import { PROGRAM_CATEGORY_META, type ProgramCategoryType } from '../model/types';

interface ProgramCategoryBadgeProps {
  type: ProgramCategoryType;
}

const ProgramCategoryBadge = ({ type }: ProgramCategoryBadgeProps) => (
  <Badge variant="outline">{PROGRAM_CATEGORY_META[type].label}</Badge>
);

export default ProgramCategoryBadge;
