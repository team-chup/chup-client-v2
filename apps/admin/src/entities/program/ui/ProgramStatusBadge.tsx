import { Badge } from '@chup/ui';

import { PROGRAM_STATUS_META, type ProgramStatusType } from '../model/types';

interface ProgramStatusBadgeProps {
  status: ProgramStatusType;
}

const ProgramStatusBadge = ({ status }: ProgramStatusBadgeProps) => {
  const { label, variant, className } = PROGRAM_STATUS_META[status];

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
};

export default ProgramStatusBadge;
