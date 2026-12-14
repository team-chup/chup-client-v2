// 학생 신청 현황(#115)과 같은 상태 값을 쓴다
export type ProgramApplicationStatusType =
  'APPLIED' | 'WAITING' | 'CONFIRMED' | 'REJECTED' | 'CANCELED' | 'ATTENDED' | 'ABSENT';

// 백엔드 프로그램 신청자 API가 아직 없어 가정한 응답 형태다. 확정되면 필드명을 맞춘다
export interface ProgramApplicantType {
  // 신청 id
  id: number;
  userId: number;
  name: string;
  studentId: string | null;
  email: string;
  phoneNumber: string | null;
  // 신청 일시(ISO 8601 LocalDateTime)
  appliedAt: string;
  status: ProgramApplicationStatusType;
}

// 학생 한 명의 프로그램 신청·출석 이력 한 건
export interface StudentProgramHistoryType {
  applicationId: number;
  programId: number;
  programTitle: string;
  // 프로그램 진행 시작 일시(ISO 8601 LocalDateTime)
  programStartAt: string;
  status: ProgramApplicationStatusType;
}

export const PROGRAM_APPLICATION_STATUS_META: Record<
  ProgramApplicationStatusType,
  {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
    className?: string;
  }
> = {
  APPLIED: { label: '신청완료', variant: 'outline' },
  WAITING: {
    label: '대기',
    variant: 'default',
    className: 'bg-accent text-accent-foreground hover:bg-accent',
  },
  CONFIRMED: {
    label: '확정',
    variant: 'default',
    className: 'bg-primary/10 text-primary hover:bg-primary/10',
  },
  REJECTED: { label: '미선발', variant: 'secondary', className: 'text-muted-foreground' },
  CANCELED: { label: '취소', variant: 'secondary', className: 'text-muted-foreground' },
  ATTENDED: {
    label: '출석',
    variant: 'default',
    className: 'bg-success/10 text-success hover:bg-success/10',
  },
  ABSENT: { label: '불참', variant: 'destructive' },
};

export const PROGRAM_APPLICATION_STATUSES = Object.keys(
  PROGRAM_APPLICATION_STATUS_META,
) as ProgramApplicationStatusType[];
