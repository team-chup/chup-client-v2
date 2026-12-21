import type { AdminProgramType, ProgramStatusType } from '@/entities/program';

const FINAL_PROGRAM_STATUSES: ProgramStatusType[] = ['CANCELLED', 'ENDED'];

// 취소·종료된 프로그램은 서버가 어떤 상태 변경도 거절한다(409)
export const isFinalProgramStatus = (status: ProgramStatusType) =>
  FINAL_PROGRAM_STATUSES.includes(status);

// 서버 ChangeProgramStatusService와 같은 규칙으로 메뉴에서 고를 수 있는 상태를 정한다.
// 모집중으로는 진행 일시 전까지만 바꿀 수 있다. startAt은 KST LocalDateTime이라 관리자 브라우저도 KST라고 본다
export const canChangeProgramStatus = (
  program: Pick<AdminProgramType, 'status' | 'startAt'>,
  nextStatus: ProgramStatusType,
  now: Date = new Date(),
) => {
  if (program.status === nextStatus) return true;
  if (isFinalProgramStatus(program.status)) return false;
  if (nextStatus === 'OPEN') return new Date(program.startAt).getTime() > now.getTime();
  return true;
};
