export const adminProgramQueryKeys = {
  all: () => ['admin-programs'] as const,
  getPrograms: () => ['admin-programs', 'list'] as const,
  getProgram: (programId?: number) => ['admin-programs', 'detail', programId] as const,
} as const;
