export const programApplicantQueryKeys = {
  all: () => ['program-applicants'] as const,
  getApplicants: (programId?: number) => ['program-applicants', 'list', programId] as const,
  getStudentHistory: (userId?: number) => ['program-applicants', 'history', userId] as const,
} as const;
