import { Badge } from '@chup/ui';

import { COMPANY_CATEGORY_META, type CompanyCategoryType } from '../model/types';

interface CompanyCategoryBadgeProps {
  type: CompanyCategoryType;
}

const CompanyCategoryBadge = ({ type }: CompanyCategoryBadgeProps) =>
  type === 'MOU' ? (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
      {COMPANY_CATEGORY_META[type].label}
    </Badge>
  ) : (
    <Badge variant="secondary">{COMPANY_CATEGORY_META[type].label}</Badge>
  );

export default CompanyCategoryBadge;
