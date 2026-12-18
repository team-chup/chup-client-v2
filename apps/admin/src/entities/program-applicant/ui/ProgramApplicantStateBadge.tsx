import { Badge } from '@chup/ui';

import { PROGRAM_APPLICANT_STATE_META, type ProgramApplicantStateType } from '../model/types';

interface ProgramApplicantStateBadgeProps {
  state: ProgramApplicantStateType;
}

const ProgramApplicantStateBadge = ({ state }: ProgramApplicantStateBadgeProps) => {
  const { label, variant, className } = PROGRAM_APPLICANT_STATE_META[state];

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
};

export default ProgramApplicantStateBadge;
