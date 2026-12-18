export const programApplicantQueryKeys = {
  all: () => ['program-applicants'] as const,
  getApplicants: (programId?: number) => ['program-applicants', 'list', programId] as const,
  getStudentAttendance: (userId?: number) => ['program-applicants', 'attendance', userId] as const,
} as const;
