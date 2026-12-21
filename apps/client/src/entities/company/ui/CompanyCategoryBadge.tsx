import { Badge } from '@chup/ui';

import { COMPANY_CATEGORY_META, type CompanyCategoryType } from '../model/types';

interface CompanyCategoryBadgeProps {
  type: CompanyCategoryType;
}

// 계약에 없는 유형이 와도 화면이 깨지지 않도록 기타로 보여준다
const CompanyCategoryBadge = ({ type }: CompanyCategoryBadgeProps) => {
  const label = (COMPANY_CATEGORY_META[type] ?? COMPANY_CATEGORY_META.ETC).label;

  return type === 'MOU' ? (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">{label}</Badge>
  ) : (
    <Badge variant="secondary">{label}</Badge>
  );
};

export default CompanyCategoryBadge;
