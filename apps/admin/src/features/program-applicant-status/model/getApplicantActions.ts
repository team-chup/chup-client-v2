import type { AdminProgramDetailType } from '@/entities/program';
import type { ProgramApplicantType, ProgramAttendanceType } from '@/entities/program-applicant';

export type ApplicantActionType =
  | { kind: 'selection'; selected: boolean; label: string }
  | { kind: 'attendance'; attendance: ProgramAttendanceType | null; label: string };

const SELECT: ApplicantActionType = { kind: 'selection', selected: true, label: '선발' };
const REJECT: ApplicantActionType = { kind: 'selection', selected: false, label: '미선발' };
const PRESENT: ApplicantActionType = { kind: 'attendance', attendance: 'PRESENT', label: '출석' };
const ABSENT: ApplicantActionType = { kind: 'attendance', attendance: 'ABSENT', label: '불참' };
const CLEAR: ApplicantActionType = { kind: 'attendance', attendance: null, label: '기록 취소' };

// startAt은 타임존 없는 KST LocalDateTime이라 브라우저 타임존과 관계없이 KST로 해석한다
export const getProgramStartTime = (startAt: string) => new Date(`${startAt}+09:00`).getTime();

// 서버 규칙을 따른다
// - 선발 여부는 검토 대기(PENDING) 신청만, 종료·취소되지 않은 프로그램에서 정할 수 있다
// - 출석은 확정된 신청자만, 취소되지 않은 프로그램이 시작한 뒤에 기록·수정·삭제할 수 있다
export const getApplicantActions = (
  { status, attendance }: Pick<ProgramApplicantType, 'status' | 'attendance'>,
  program: Pick<AdminProgramDetailType, 'status' | 'startAt'>,
  now: Date,
): ApplicantActionType[] => {
  if (status === 'PENDING') {
    return program.status === 'ENDED' || program.status === 'CANCELLED' ? [] : [SELECT, REJECT];
  }

  const isAttendanceOpen =
    program.status !== 'CANCELLED' && now.getTime() >= getProgramStartTime(program.startAt);

  if (status !== 'CONFIRMED' || !isAttendanceOpen) return [];

  switch (attendance) {
    case 'PRESENT':
      return [ABSENT, CLEAR];
    case 'ABSENT':
      return [PRESENT, CLEAR];
    case null:
      return [PRESENT, ABSENT];
    // 계약에 없는 값이 와도 페이지가 깨지지 않도록 처리 버튼만 숨긴다
    default:
      return [];
  }
};
