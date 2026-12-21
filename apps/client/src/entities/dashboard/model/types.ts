import type { CompanyCategoryType } from '@/entities/company/@x/dashboard';

export interface RecommendedJobType {
  id: number;
  companyName: string;
  // 카드에 배지로 표시하는 기업 유형
  companyType: CompanyCategoryType;
  dDay: number;
}

// 선착순은 신청 즉시 확정되고, 검토 후 선발은 관리자가 확정할 때 정원에 반영된다
export type ProgramSelectionType = 'FIRST_COME' | 'REVIEW';

export type ProgramApplicationStatusType = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export interface UpcomingProgramType {
  id: number;
  title: string;
  // 진행 일시(ISO 8601 LocalDateTime, KST)
  startAt: string;
  dDay: number;
  capacity: number;
  remainingSeats: number;
  selectionType: ProgramSelectionType;
  // 로그인한 학생의 신청 여부와 상태. 신청하지 않았으면 applicationStatus는 null이다
  applied: boolean;
  applicationStatus: ProgramApplicationStatusType | null;
}

export interface StudentDashboardType {
  openJobs: number;
  myApplications: number;
  passed: number;
  recommendedJobs: RecommendedJobType[];
  // 다가오는 교내 취업 프로그램. 최대 3개, 진행 일시 오름차순
  upcomingPrograms: UpcomingProgramType[];
}

export const PROGRAM_APPLICATION_STATUS_META: Record<
  ProgramApplicationStatusType,
  { label: string }
> = {
  PENDING: { label: '검토 대기' },
  CONFIRMED: { label: '신청 확정' },
  REJECTED: { label: '미선발' },
};
