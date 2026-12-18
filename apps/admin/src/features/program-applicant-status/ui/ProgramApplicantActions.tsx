'use client';

import { useState } from 'react';

import { Button, Dialog, DialogContent, DialogTitle } from '@chup/ui';

import type { AdminProgramDetailType } from '@/entities/program';
import type { ProgramApplicantType } from '@/entities/program-applicant';

import { type ApplicantActionType, getApplicantActions } from '../model/getApplicantActions';
import { usePatchProgramApplicantAttendance } from '../model/usePatchProgramApplicantAttendance';
import { usePatchProgramApplicantSelection } from '../model/usePatchProgramApplicantSelection';
import { useProgramNow } from '../model/useProgramNow';

// 선발·출석은 강조하고 미선발·불참·기록 취소는 외곽선으로 구분한다
const isPositiveAction = (action: ApplicantActionType) =>
  action.kind === 'selection' ? action.selected : action.attendance === 'PRESENT';

interface ProgramApplicantActionsProps {
  programId: number;
  applicant: ProgramApplicantType;
  program: Pick<AdminProgramDetailType, 'status' | 'startAt'>;
}

const ProgramApplicantActions = ({
  programId,
  applicant,
  program,
}: ProgramApplicantActionsProps) => {
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState<boolean>(false);
  const { mutate: patchSelection, isPending: isSelectionPending } =
    usePatchProgramApplicantSelection();
  const { mutate: patchAttendance, isPending: isAttendancePending } =
    usePatchProgramApplicantAttendance();
  const now = useProgramNow(program.startAt);
  const actions = getApplicantActions(applicant, program, now);
  const isPending = isSelectionPending || isAttendancePending;

  const closeRejectDialog = () => setIsRejectDialogOpen(false);

  const handleReject = () =>
    patchSelection(
      { programId, applicationId: applicant.id, selected: false },
      { onSuccess: closeRejectDialog },
    );

  const handleAction = (action: ApplicantActionType) => {
    if (action.kind === 'attendance') {
      patchAttendance({ programId, applicationId: applicant.id, attendance: action.attendance });
      return;
    }
    // 미선발은 서버에서 되돌릴 수 없어 한 번 더 확인한다
    if (!action.selected) {
      setIsRejectDialogOpen(true);
      return;
    }
    patchSelection({ programId, applicationId: applicant.id, selected: true });
  };

  if (actions.length === 0) return <span className="text-muted-foreground text-sm">-</span>;

  return (
    <div className="flex justify-end gap-1.5">
      {actions.map((action) => (
        <Button
          key={action.label}
          size="sm"
          variant={isPositiveAction(action) ? 'secondary' : 'outline'}
          disabled={isPending}
          aria-label={`${applicant.name} ${action.label}`}
          onClick={() => handleAction(action)}
        >
          {action.label}
        </Button>
      ))}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="bg-card top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border p-6 text-left shadow-xl">
          <DialogTitle className="text-lg font-semibold">
            {applicant.name} 학생을 미선발할까요?
          </DialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">
            미선발 처리한 신청은 다시 선발할 수 없어요.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={closeRejectDialog}>
              닫기
            </Button>
            <Button variant="destructive" disabled={isSelectionPending} onClick={handleReject}>
              미선발
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProgramApplicantActions;
