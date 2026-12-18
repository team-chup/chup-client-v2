// 서버 ProgramApplicationStatus. 선착순은 신청 즉시 CONFIRMED, 검토 후 선발은 PENDING으로 들어온다
export type ProgramApplicationStatusType = 'PENDING' | 'CONFIRMED' | 'REJECTED';

// 서버 ProgramAttendance. 확정된 신청자만 프로그램 시작 후 기록할 수 있다
export type ProgramAttendanceType = 'PRESENT' | 'ABSENT';

// 목록에서 보여주는 상태. 확정된 신청자는 출석 기록이 있으면 출석·불참으로 보여준다
export type ProgramApplicantStateType = ProgramApplicationStatusType | ProgramAttendanceType;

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
  attendance: ProgramAttendanceType | null;
}

// 학생 한 명의 프로그램 출석 기록 한 건. 출석을 기록한 프로그램만 내려온다
export interface StudentProgramAttendanceType {
  programId: number;
  title: string;
  // 프로그램 진행 시작 일시(ISO 8601 LocalDateTime)
  startAt: string;
  attendance: ProgramAttendanceType;
}

export const PROGRAM_APPLICANT_STATE_META: Record<
  ProgramApplicantStateType,
  {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
    className?: string;
  }
> = {
  PENDING: { label: '검토 대기', variant: 'outline' },
  CONFIRMED: {
    label: '확정',
    variant: 'default',
    className: 'bg-primary/10 text-primary hover:bg-primary/10',
  },
  REJECTED: { label: '미선발', variant: 'secondary', className: 'text-muted-foreground' },
  PRESENT: {
    label: '출석',
    variant: 'default',
    className: 'bg-success/10 text-success hover:bg-success/10',
  },
  ABSENT: { label: '불참', variant: 'destructive' },
};

export const PROGRAM_APPLICANT_STATES = Object.keys(
  PROGRAM_APPLICANT_STATE_META,
) as ProgramApplicantStateType[];
