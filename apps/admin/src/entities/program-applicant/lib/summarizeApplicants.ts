import type { ProgramApplicationStatusType } from '../model/types';

export interface ApplicantSummaryType {
  // 선발이 확정된 인원. 출석·불참도 확정된 뒤의 상태라 포함한다
  confirmed: number;
  waiting: number;
  // 선발 검토가 필요한 신청
  pending: number;
  attended: number;
  absent: number;
  // 출석 체크를 마친 인원 중 출석 비율(%). 체크한 인원이 없으면 null
  attendanceRate: number | null;
}

const CONFIRMED_STATUSES: ProgramApplicationStatusType[] = ['CONFIRMED', 'ATTENDED', 'ABSENT'];

export const summarizeApplicants = (
  applicants: { status: ProgramApplicationStatusType }[],
): ApplicantSummaryType => {
  const count = (statuses: ProgramApplicationStatusType[]) =>
    applicants.filter(({ status }) => statuses.includes(status)).length;
  const attended = count(['ATTENDED']);
  const absent = count(['ABSENT']);
  const checked = attended + absent;

  return {
    confirmed: count(CONFIRMED_STATUSES),
    waiting: count(['WAITING']),
    pending: count(['APPLIED']),
    attended,
    absent,
    attendanceRate: checked > 0 ? Math.round((attended / checked) * 100) : null,
  };
};
