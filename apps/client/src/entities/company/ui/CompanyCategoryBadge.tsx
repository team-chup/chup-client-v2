import { Badge } from '@chup/ui';

import { COMPANY_CATEGORY_META, type CompanyCategoryType } from '../model/types';

interface CompanyCategoryBadgeProps {
  type: CompanyCategoryType;
}

// 유형이 없거나 계약에 없는 값이면 실제 '기타' 유형과 헷갈리지 않도록 배지를 숨긴다
const CompanyCategoryBadge = ({ type }: CompanyCategoryBadgeProps) => {
  const meta = COMPANY_CATEGORY_META[type];
  if (!meta) return null;

  return type === 'MOU' ? (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">{meta.label}</Badge>
  ) : (
    <Badge variant="secondary">{meta.label}</Badge>
  );
};

export default CompanyCategoryBadge;
