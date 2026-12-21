import { Badge } from '@chup/ui';

import { PROGRAM_STATUS_META, type ProgramStatusType } from '../model/types';

interface ProgramStatusBadgeProps {
  status: ProgramStatusType;
}

// 서버 ProgramStatus에 값이 추가돼 클라이언트가 모르는 상태가 와도 목록이 깨지지 않도록 원문을 보여준다
const ProgramStatusBadge = ({ status }: ProgramStatusBadgeProps) => {
  const { label, variant, className } = (PROGRAM_STATUS_META[status] as
    (typeof PROGRAM_STATUS_META)[ProgramStatusType] | undefined) ?? {
    label: status,
    variant: 'secondary',
  };

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
};

export default ProgramStatusBadge;
