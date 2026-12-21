export const adminProgramUrl = {
  getPrograms: () => '/api/admin/programs',
  patchProgramStatus: (programId: number) => `/api/admin/programs/${programId}/status`,
  deleteProgram: (programId: number) => `/api/admin/programs/${programId}`,
} as const;
