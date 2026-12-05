import { Badge } from '@chup/ui';

import type { MouExpiryType } from '../lib/mouExpiry';

interface MouExpiryBadgeProps {
  expiry: MouExpiryType;
}

const MouExpiryBadge = ({ expiry }: MouExpiryBadgeProps) => {
  if (expiry.status === 'ACTIVE') return null;
  if (expiry.status === 'EXPIRED') return <Badge variant="destructive">만료됨</Badge>;

  return (
    <Badge variant="destructive">
      {expiry.daysLeft === 0 ? '오늘 만료' : `D-${expiry.daysLeft}`}
    </Badge>
  );
};

export default MouExpiryBadge;
