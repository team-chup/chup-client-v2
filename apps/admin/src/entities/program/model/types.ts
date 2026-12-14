export type ProgramCategoryType =
  'LECTURE' | 'MENTORING' | 'MOCK_INTERVIEW' | 'COMPANY_BRIEFING' | 'ETC';

export type ProgramStatusType = 'RECRUITING' | 'CLOSED' | 'FINISHED' | 'CANCELED';

// 백엔드 프로그램 API가 아직 없어 가정한 응답 형태다. 확정되면 필드명을 맞춘다
export interface AdminProgramType {
  id: number;
  title: string;
  type: ProgramCategoryType;
  // 진행 시작·종료 일시(ISO 8601 LocalDateTime)
  startAt: string;
  endAt: string;
  status: ProgramStatusType;
  applicantCount: number;
  capacity: number;
}

export const PROGRAM_CATEGORY_META: Record<ProgramCategoryType, { label: string }> = {
  LECTURE: { label: '특강' },
  MENTORING: { label: '멘토링' },
  MOCK_INTERVIEW: { label: '모의면접' },
  COMPANY_BRIEFING: { label: '기업설명회' },
  ETC: { label: '기타' },
};

export const PROGRAM_STATUS_META: Record<
  ProgramStatusType,
  { label: string; variant: 'default' | 'secondary' | 'destructive'; className?: string }
> = {
  RECRUITING: {
    label: '모집중',
    variant: 'default',
    className: 'bg-primary/10 text-primary hover:bg-primary/10',
  },
  CLOSED: { label: '마감', variant: 'secondary' },
  FINISHED: { label: '종료', variant: 'secondary', className: 'text-muted-foreground' },
  CANCELED: { label: '취소', variant: 'destructive' },
};

export const PROGRAM_STATUSES = Object.keys(PROGRAM_STATUS_META) as ProgramStatusType[];
