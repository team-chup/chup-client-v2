// 프로그램 등록 폼에서 고르는 유형 코드다. 서버의 type은 자유 문자열이라 이 밖의 값이 올 수 있다
export type ProgramCategoryType =
  'LECTURE' | 'MENTORING' | 'MOCK_INTERVIEW' | 'COMPANY_BRIEFING' | 'ETC';

// 서버 ProgramStatus. 취소(CANCELLED)·종료(ENDED)된 프로그램은 다른 상태로 바꿀 수 없다
export type ProgramStatusType = 'OPEN' | 'CLOSED' | 'ENDED' | 'CANCELLED';

export type ProgramSelectionType = 'FIRST_COME' | 'REVIEW';

export type ProgramGradeType = 1 | 2 | 3;

// 서버 ProgramResponse 중 목록에서 쓰는 필드
export interface AdminProgramType {
  id: number;
  title: string;
  // 유형은 서버에서 선택 입력인 자유 문자열(최대 50자)이다
  type: string | null;
  // 진행 일시(ISO 8601 LocalDateTime, KST). 종료 일시는 따로 없다
  startAt: string;
  status: ProgramStatusType;
  // 검토 대기·미선발을 포함한 전체 신청 수
  applicantCount: number;
  // 선발이 확정되어 정원에 반영된 인원
  enrolledCount: number;
  capacity: number;
  remainingSeats: number;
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
  OPEN: {
    label: '모집중',
    variant: 'default',
    className: 'bg-primary/10 text-primary hover:bg-primary/10',
  },
  CLOSED: { label: '마감', variant: 'secondary' },
  ENDED: { label: '종료', variant: 'secondary', className: 'text-muted-foreground' },
  CANCELLED: { label: '취소', variant: 'destructive' },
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
