'use client';

import { Button } from '@chup/ui';

import type { ProgramSelectionType } from '@/entities/program';
import type { ProgramApplicantType } from '@/entities/program-applicant';

import { getApplicantActions } from '../model/getApplicantActions';
import { usePatchProgramApplicantStatus } from '../model/usePatchProgramApplicantStatus';

interface ProgramApplicantActionsProps {
  programId: number;
  applicant: ProgramApplicantType;
  selectionType: ProgramSelectionType;
}

const ProgramApplicantActions = ({
  programId,
  applicant,
  selectionType,
}: ProgramApplicantActionsProps) => {
  const { mutate: patchStatus, isPending } = usePatchProgramApplicantStatus();
  const actions = getApplicantActions(applicant.status, selectionType);

  if (actions.length === 0) return <span className="text-muted-foreground text-sm">-</span>;

  return (
    <div className="flex justify-end gap-1.5">
      {actions.map(({ status, label }) => (
        <Button
          key={status}
          size="sm"
          variant={status === 'REJECTED' || status === 'ABSENT' ? 'outline' : 'secondary'}
          disabled={isPending}
          aria-label={`${applicant.name} ${label}`}
          onClick={() => patchStatus({ programId, applicationId: applicant.id, status })}
        >
          {label}
        </Button>
      ))}
    </div>
  );
};

export default ProgramApplicantActions;
