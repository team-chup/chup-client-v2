export const adminProgramUrl = {
  getPrograms: () => '/api/admin/programs',
  getProgram: (programId: number) => `/api/admin/programs/${programId}`,
  postProgram: () => '/api/admin/programs',
  patchProgram: (programId: number) => `/api/admin/programs/${programId}`,
  patchProgramStatus: (programId: number) => `/api/admin/programs/${programId}/status`,
  deleteProgram: (programId: number) => `/api/admin/programs/${programId}`,
} as const;
