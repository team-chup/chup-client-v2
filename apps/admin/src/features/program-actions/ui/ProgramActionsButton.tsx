'use client';

import { useState } from 'react';

import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@chup/ui';
import { MoreHorizontal } from 'lucide-react';

import {
  type AdminProgramType,
  PROGRAM_STATUS_META,
  PROGRAM_STATUSES,
  type ProgramStatusType,
} from '@/entities/program';

import { useDeleteProgram } from '../model/useDeleteProgram';
import { usePatchProgramStatus } from '../model/usePatchProgramStatus';

type ProgramDialogType = 'delete' | 'cancel' | 'reopen';

// 끝난 프로그램을 다른 상태로 되돌리면 신청을 다시 받거나 학생 신청에 영향을 주므로 확인을 거친다
const REOPEN_CONFIRM_STATUSES: ProgramStatusType[] = ['CANCELED', 'FINISHED'];

interface ProgramActionsButtonProps {
  program: AdminProgramType;
}

const ProgramActionsButton = ({ program }: ProgramActionsButtonProps) => {
  // 닫히는 애니메이션 동안 내용이 바뀌지 않도록 다이얼로그 종류는 닫아도 유지한다
  const [dialog, setDialog] = useState<ProgramDialogType>('delete');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  // 변경 후 목록이 다시 불러와져도 닫히는 동안 문구가 바뀌지 않도록 변경 전 상태도 함께 기억한다
  const [reopen, setReopen] = useState<{ from: ProgramStatusType; to: ProgramStatusType }>({
    from: 'CANCELED',
    to: 'RECRUITING',
  });
  const { mutate: patchProgramStatus, isPending: isStatusPending } = usePatchProgramStatus();
  const { mutate: deleteProgram, isPending: isDeletePending } = useDeleteProgram();
  const hasApplicants = program.applicantCount > 0;
  const isCanceled = program.status === 'CANCELED';

  const openDialog = (type: ProgramDialogType) => {
    setDialog(type);
    setIsDialogOpen(true);
  };

  const closeDialog = () => setIsDialogOpen(false);

  const handleStatusChange = (status: ProgramStatusType) => {
    if (status === program.status) return;
    // 취소는 학생 신청에 영향을 주므로 한 번 더 확인한다
    if (status === 'CANCELED') {
      openDialog('cancel');
      return;
    }
    if (REOPEN_CONFIRM_STATUSES.includes(program.status)) {
      setReopen({ from: program.status, to: status });
      openDialog('reopen');
      return;
    }
    patchProgramStatus({ programId: program.id, status });
  };

  const handleCancel = () =>
    patchProgramStatus({ programId: program.id, status: 'CANCELED' }, { onSuccess: closeDialog });

  const handleReopen = () =>
    patchProgramStatus({ programId: program.id, status: reopen.to }, { onSuccess: closeDialog });

  const handleDelete = () => deleteProgram(program.id, { onSuccess: closeDialog });

  const renderDialogBody = () => {
    if (dialog === 'cancel') {
      return (
        <>
          <DialogTitle>{program.title}을(를) 취소할까요?</DialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">
            취소한 프로그램은 더 이상 신청을 받지 않아요.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={closeDialog}>
              닫기
            </Button>
            <Button variant="destructive" disabled={isStatusPending} onClick={handleCancel}>
              프로그램 취소
            </Button>
          </div>
        </>
      );
    }

    if (dialog === 'reopen') {
      return (
        <>
          <DialogTitle>{program.title}의 상태를 바꿀까요?</DialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">
            {`'${PROGRAM_STATUS_META[reopen.from].label}' 상태인 프로그램을 '${PROGRAM_STATUS_META[reopen.to].label}' 상태로 바꿔요.`}
            {reopen.to === 'RECRUITING' && ' 학생들의 신청을 다시 받게 돼요.'}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={closeDialog}>
              닫기
            </Button>
            <Button disabled={isStatusPending} onClick={handleReopen}>
              상태 변경
            </Button>
          </div>
        </>
      );
    }

    if (!hasApplicants) {
      return (
        <>
          <DialogTitle>{program.title}을(를) 삭제할까요?</DialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">삭제한 프로그램은 복구할 수 없어요.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={closeDialog}>
              닫기
            </Button>
            <Button variant="destructive" disabled={isDeletePending} onClick={handleDelete}>
              삭제
            </Button>
          </div>
        </>
      );
    }

    // 신청 이력을 남기기 위해 신청자가 있는 프로그램은 삭제 대신 취소 처리한다
    return (
      <>
        <DialogTitle>프로그램을 삭제할 수 없어요</DialogTitle>
        <p className="text-muted-foreground mt-2 text-sm">
          {isCanceled
            ? `신청자가 ${program.applicantCount}명 있어 삭제할 수 없어요. 이미 취소된 프로그램이에요.`
            : `신청자가 ${program.applicantCount}명 있어 삭제 대신 취소 처리해야 해요. 프로그램을 취소할까요?`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          {isCanceled ? (
            <Button onClick={closeDialog}>확인</Button>
          ) : (
            <>
              <Button variant="outline" onClick={closeDialog}>
                닫기
              </Button>
              <Button variant="destructive" disabled={isStatusPending} onClick={handleCancel}>
                프로그램 취소
              </Button>
            </>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" aria-label={`${program.title} 관리 메뉴`} />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-36">
          <DropdownMenuGroup>
            <DropdownMenuLabel>상태 변경</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={program.status}
              onValueChange={(value: ProgramStatusType) => handleStatusChange(value)}
            >
              {PROGRAM_STATUSES.map((status) => (
                <DropdownMenuRadioItem key={status} value={status} disabled={isStatusPending}>
                  {PROGRAM_STATUS_META[status].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => openDialog('delete')}>
            프로그램 삭제
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card top-1/2 left-1/2 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6 shadow-xl">
          {renderDialogBody()}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProgramActionsButton;
