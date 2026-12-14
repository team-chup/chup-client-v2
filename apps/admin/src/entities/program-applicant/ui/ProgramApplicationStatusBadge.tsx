import { Badge } from '@chup/ui';

import { PROGRAM_APPLICATION_STATUS_META, type ProgramApplicationStatusType } from '../model/types';

interface ProgramApplicationStatusBadgeProps {
  status: ProgramApplicationStatusType;
}

const ProgramApplicationStatusBadge = ({ status }: ProgramApplicationStatusBadgeProps) => {
  const { label, variant, className } = PROGRAM_APPLICATION_STATUS_META[status];

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
};

export default ProgramApplicationStatusBadge;
