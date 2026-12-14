export type ProgramCategoryType =
  'LECTURE' | 'MENTORING' | 'MOCK_INTERVIEW' | 'COMPANY_BRIEFING' | 'ETC';

export type ProgramStatusType = 'RECRUITING' | 'CLOSED' | 'FINISHED' | 'CANCELED';

export type ProgramSelectionType = 'FIRST_COME' | 'REVIEW';

export type ProgramGradeType = 1 | 2 | 3;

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

export interface ProgramAttachmentType {
  id: number;
  fileName: string;
}

// 백엔드 프로그램 상세 API가 아직 없어 가정한 응답 형태다. 확정되면 필드명을 맞춘다
export interface AdminProgramDetailType extends AdminProgramType {
  description: string;
  // 연사·관련 기업은 없을 수 있다(예: 교내 모의면접)
  speaker: string | null;
  companyName: string | null;
  place: string;
  // 신청 시작·마감 일시(ISO 8601 LocalDateTime)
  applyStartAt: string;
  applyEndAt: string;
  targetGrades: ProgramGradeType[];
  selectionType: ProgramSelectionType;
  // 선발이 확정된 인원. 정원은 이보다 작게 바꿀 수 없다
  confirmedCount: number;
  attachments: ProgramAttachmentType[];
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

export const PROGRAM_CATEGORIES = Object.keys(PROGRAM_CATEGORY_META) as ProgramCategoryType[];

export const PROGRAM_SELECTION_META: Record<
  ProgramSelectionType,
  { label: string; description: string }
> = {
  FIRST_COME: { label: '선착순', description: '신청하면 정원까지 바로 확정돼요.' },
  REVIEW: { label: '검토 후 선발', description: '관리자가 신청자를 검토한 뒤 확정해요.' },
};

export const PROGRAM_SELECTIONS = Object.keys(PROGRAM_SELECTION_META) as ProgramSelectionType[];

export const PROGRAM_GRADES: ProgramGradeType[] = [1, 2, 3];

export const PROGRAM_STATUSES = Object.keys(PROGRAM_STATUS_META) as ProgramStatusType[];
