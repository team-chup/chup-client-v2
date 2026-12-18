import type { ProgramApplicantStateType, ProgramApplicantType } from '../model/types';

// 출석은 확정된 신청자에게만 기록되므로 확정 상태일 때만 출석 기록을 상태로 쓴다
export const getApplicantState = ({
  status,
  attendance,
}: Pick<ProgramApplicantType, 'status' | 'attendance'>): ProgramApplicantStateType =>
  status === 'CONFIRMED' && attendance ? attendance : status;
