'use client';

import { useState } from 'react';

import Link from 'next/link';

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

import { canChangeProgramStatus, isFinalProgramStatus } from '../model/programStatusTransition';
import { useDeleteProgram } from '../model/useDeleteProgram';
import { usePatchProgramStatus } from '../model/usePatchProgramStatus';

// 삭제 다이얼로그는 신청자 유무에 따라 세 가지로 나뉜다.
// 서버는 신청 내역이 있으면 상태와 관계없이 취소로 바꾸므로, 이미 취소·종료된 프로그램은 요청하지 않고 막는다
type ProgramDialogType = 'cancel' | 'end' | 'delete' | 'deleteAsCancel' | 'deleteBlocked';

interface ProgramActionsButtonProps {
  program: AdminProgramType;
}

const ProgramActionsButton = ({ program }: ProgramActionsButtonProps) => {
  // 닫히는 애니메이션 동안 내용이 바뀌지 않도록 다이얼로그 종류는 열 때 정하고 닫아도 유지한다
  const [dialog, setDialog] = useState<ProgramDialogType>('delete');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const { mutate: patchProgramStatus, isPending: isStatusPending } = usePatchProgramStatus();
  const { mutate: deleteProgram, isPending: isDeletePending } = useDeleteProgram();
  const hasApplicants = program.applicantCount > 0;
  const isFinal = isFinalProgramStatus(program.status);

  const statusHint = isFinal
    ? '취소·종료된 프로그램은 상태를 바꿀 수 없어요.'
    : !canChangeProgramStatus(program, 'OPEN')
      ? '진행 일시가 지나 모집중으로 바꿀 수 없어요.'
      : null;

  const openDialog = (type: ProgramDialogType) => {
    setDialog(type);
    setIsDialogOpen(true);
  };

  const closeDialog = () => setIsDialogOpen(false);

  const openDeleteDialog = () => {
    if (!hasApplicants) openDialog('delete');
    else if (isFinal) openDialog('deleteBlocked');
    else openDialog('deleteAsCancel');
  };

  const handleStatusChange = (status: ProgramStatusType) => {
    if (status === program.status || !canChangeProgramStatus(program, status)) return;
    // 취소·종료는 되돌릴 수 없으므로 한 번 더 확인한다
    if (status === 'CANCELLED') {
      openDialog('cancel');
      return;
    }
    if (status === 'ENDED') {
      openDialog('end');
      return;
    }
    patchProgramStatus({ programId: program.id, status });
  };

  // 서버가 거절해도 목록을 다시 불러오므로 낡은 확인 내용이 남지 않게 성공 여부와 관계없이 닫는다
  const handleConfirmStatus = (status: ProgramStatusType) =>
    patchProgramStatus({ programId: program.id, status }, { onSettled: closeDialog });

  const handleDelete = () => deleteProgram({ programId: program.id }, { onSettled: closeDialog });

  const renderConfirmDialog = ({
    title,
    description,
    actionLabel,
    isPending,
    onConfirm,
  }: {
    title: string;
    description: string;
    actionLabel: string;
    isPending: boolean;
    onConfirm: () => void;
  }) => (
    <>
      <DialogTitle>{title}</DialogTitle>
      <p className="text-muted-foreground mt-2 text-sm">{description}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={closeDialog}>
          닫기
        </Button>
        <Button variant="destructive" disabled={isPending} onClick={onConfirm}>
          {actionLabel}
        </Button>
      </div>
    </>
  );

  const renderDialogBody = () => {
    switch (dialog) {
      case 'cancel':
        return renderConfirmDialog({
          title: `${program.title}을(를) 취소할까요?`,
          description: '취소한 프로그램은 신청을 받지 않으며 다른 상태로 되돌릴 수 없어요.',
          actionLabel: '프로그램 취소',
          isPending: isStatusPending,
          onConfirm: () => handleConfirmStatus('CANCELLED'),
        });
      case 'end':
        return renderConfirmDialog({
          title: `${program.title}을(를) 종료할까요?`,
          description: '종료한 프로그램은 다른 상태로 되돌릴 수 없어요.',
          actionLabel: '종료',
          isPending: isStatusPending,
          onConfirm: () => handleConfirmStatus('ENDED'),
        });
      case 'delete':
        return renderConfirmDialog({
          title: `${program.title}을(를) 삭제할까요?`,
          description: '삭제한 프로그램은 복구할 수 없어요.',
          actionLabel: '삭제',
          isPending: isDeletePending,
          onConfirm: handleDelete,
        });
      case 'deleteAsCancel':
        return renderConfirmDialog({
          title: '삭제 대신 취소돼요',
          description: `신청자 ${program.applicantCount}명의 신청 내역을 보존하기 위해 프로그램을 삭제하지 않고 취소해요. 취소한 프로그램은 다른 상태로 되돌릴 수 없어요.`,
          actionLabel: '프로그램 취소',
          isPending: isDeletePending,
          onConfirm: handleDelete,
        });
      case 'deleteBlocked':
        return (
          <>
            <DialogTitle>프로그램을 삭제할 수 없어요</DialogTitle>
            <p className="text-muted-foreground mt-2 text-sm">
              {`신청자가 ${program.applicantCount}명 있어 신청 내역을 보존해야 해요. 이미 ${PROGRAM_STATUS_META[program.status].label}된 프로그램이에요.`}
            </p>
            <div className="mt-6 flex justify-end">
              <Button onClick={closeDialog}>확인</Button>
            </div>
          </>
        );
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" aria-label={`${program.title} 관리 메뉴`} />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-w-60 min-w-36">
          <DropdownMenuGroup>
            <DropdownMenuLabel>상태 변경</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={program.status}
              onValueChange={(value: ProgramStatusType) => handleStatusChange(value)}
            >
              {PROGRAM_STATUSES.map((status) => (
                <DropdownMenuRadioItem
                  key={status}
                  value={status}
                  // 확인 다이얼로그가 열린 메뉴 위에 겹치지 않도록 고르면 메뉴를 닫는다
                  closeOnClick
                  disabled={isStatusPending || !canChangeProgramStatus(program, status)}
                >
                  {PROGRAM_STATUS_META[status].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            {statusHint && (
              <p className="text-muted-foreground px-2 py-1.5 text-xs">{statusHint}</p>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href={`/programs/${program.id}/applicants`} />}>
            신청자 관리
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={`/programs/${program.id}/edit`} />}>
            프로그램 수정
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={openDeleteDialog}>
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
