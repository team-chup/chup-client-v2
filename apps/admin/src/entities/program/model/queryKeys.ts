export const adminProgramQueryKeys = {
  all: () => ['admin-programs'] as const,
  getPrograms: () => ['admin-programs', 'list'] as const,
} as const;
