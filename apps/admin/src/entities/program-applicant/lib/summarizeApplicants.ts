import type { ProgramApplicantType, ProgramAttendanceType } from '../model/types';

export interface AttendanceSummaryType {
  attended: number;
  absent: number;
  // 출석을 기록한 인원 중 출석 비율(%). 기록한 인원이 없으면 null
  attendanceRate: number | null;
}

export interface ApplicantSummaryType extends AttendanceSummaryType {
  // 선발이 확정된 인원. 출석·불참이 기록된 인원도 포함한다
  confirmed: number;
  // 선발 검토가 필요한 신청
  pending: number;
  rejected: number;
}

export const summarizeAttendance = (
  attendances: (ProgramAttendanceType | null)[],
): AttendanceSummaryType => {
  const attended = attendances.filter((attendance) => attendance === 'PRESENT').length;
  const absent = attendances.filter((attendance) => attendance === 'ABSENT').length;
  const recorded = attended + absent;

  return {
    attended,
    absent,
    attendanceRate: recorded > 0 ? Math.round((attended / recorded) * 100) : null,
  };
};

export const summarizeApplicants = (
  applicants: Pick<ProgramApplicantType, 'status' | 'attendance'>[],
): ApplicantSummaryType => {
  const confirmed = applicants.filter(({ status }) => status === 'CONFIRMED');

  return {
    confirmed: confirmed.length,
    pending: applicants.filter(({ status }) => status === 'PENDING').length,
    rejected: applicants.filter(({ status }) => status === 'REJECTED').length,
    ...summarizeAttendance(confirmed.map(({ attendance }) => attendance)),
  };
};
