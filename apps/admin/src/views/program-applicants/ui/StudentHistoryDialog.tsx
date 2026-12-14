'use client';

import { Button, Dialog, DialogContent, DialogTitle } from '@chup/ui';
import { CircleAlert, Inbox, Loader2 } from 'lucide-react';

import {
  formatDateTime,
  ProgramApplicationStatusBadge,
  summarizeApplicants,
  useGetStudentProgramHistory,
} from '@/entities/program-applicant';

export interface HistoryStudentType {
  userId: number;
  name: string;
  studentId: string | null;
}

interface StudentHistoryDialogProps {
  // 닫히는 애니메이션 동안 내용이 비지 않도록 닫아도 마지막 학생을 유지한다
  student?: HistoryStudentType;
  isOpen: boolean;
  onClose: () => void;
}

const StudentHistoryDialog = ({ student, isOpen, onClose }: StudentHistoryDialogProps) => {
  const { data: histories, isError, isPending } = useGetStudentProgramHistory(student?.userId);
  const summary = summarizeApplicants(histories ?? []);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card top-1/2 left-1/2 flex max-h-[80vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border p-6 shadow-xl">
        <DialogTitle className="text-lg font-semibold">
          {student?.name}
          {student?.studentId && (
            <span className="text-muted-foreground ml-2 text-sm font-normal">
              {student.studentId}
            </span>
          )}
        </DialogTitle>
        <p className="text-muted-foreground mt-1 text-sm">취업 프로그램 참여·출석 이력</p>
        {histories && histories.length > 0 && (
          <dl className="bg-secondary/60 mt-4 grid grid-cols-4 gap-2 rounded-lg p-3 text-center text-sm">
            <div>
              <dt className="text-muted-foreground text-xs">확정</dt>
              <dd className="font-semibold tabular-nums">{summary.confirmed}회</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">출석</dt>
              <dd className="font-semibold tabular-nums">{summary.attended}회</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">불참</dt>
              <dd className="font-semibold tabular-nums">{summary.absent}회</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">출석률</dt>
              <dd className="font-semibold tabular-nums">
                {summary.attendanceRate === null ? '-' : `${summary.attendanceRate}%`}
              </dd>
            </div>
          </dl>
        )}
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {isPending && (
            <p className="text-muted-foreground flex items-center gap-2 py-6 text-sm">
              <Loader2 className="size-4 animate-spin" />
              이력을 불러오는 중이에요.
            </p>
          )}
          {isError && (
            <p className="text-muted-foreground flex items-center gap-2 py-6 text-sm">
              <CircleAlert className="size-4" />
              이력을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
            </p>
          )}
          {histories?.length === 0 && (
            <p className="text-muted-foreground flex items-center gap-2 py-6 text-sm">
              <Inbox className="size-4" />
              아직 신청한 프로그램이 없어요.
            </p>
          )}
          {histories && histories.length > 0 && (
            <ul className="flex flex-col divide-y">
              {histories.map((history) => (
                <li key={history.applicationId} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{history.programTitle}</p>
                    <p className="text-muted-foreground text-sm tabular-nums">
                      {formatDateTime(history.programStartAt)}
                    </p>
                  </div>
                  <ProgramApplicationStatusBadge status={history.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={onClose}>닫기</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StudentHistoryDialog;
