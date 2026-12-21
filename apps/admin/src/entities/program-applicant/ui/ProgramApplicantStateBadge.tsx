import { Badge } from '@chup/ui';

import { PROGRAM_APPLICANT_STATE_META, type ProgramApplicantStateType } from '../model/types';

interface ProgramApplicantStateBadgeProps {
  state: ProgramApplicantStateType;
}

// 계약에 없는 상태가 와도 목록이 깨지지 않도록 원문을 보여준다
const ProgramApplicantStateBadge = ({ state }: ProgramApplicantStateBadgeProps) => {
  const { label, variant, className } = (PROGRAM_APPLICANT_STATE_META[state] as
    (typeof PROGRAM_APPLICANT_STATE_META)[ProgramApplicantStateType] | undefined) ?? {
    label: state,
    variant: 'secondary',
  };

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
};

export default ProgramApplicantStateBadge;
