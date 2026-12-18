// 프로그램 등록 폼에서 고르는 유형 코드다. 서버의 type은 자유 문자열이라 이 밖의 값이 올 수 있다
export type ProgramCategoryType =
  'LECTURE' | 'MENTORING' | 'MOCK_INTERVIEW' | 'COMPANY_BRIEFING' | 'ETC';

// 서버 ProgramStatus. 취소(CANCELLED)·종료(ENDED)된 프로그램은 다른 상태로 바꿀 수 없다
export type ProgramStatusType = 'OPEN' | 'CLOSED' | 'ENDED' | 'CANCELLED';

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

export const PROGRAM_STATUSES = Object.keys(PROGRAM_STATUS_META) as ProgramStatusType[];
