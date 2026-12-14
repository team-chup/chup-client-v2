// 백엔드 프로그램 API가 아직 없어 가정한 계약이다. 확정되면 경로를 맞춘다
export const adminProgramUrl = {
  getPrograms: () => '/api/admin/programs',
  getProgram: (programId: number) => `/api/admin/programs/${programId}`,
  postProgram: () => '/api/admin/programs',
  patchProgram: (programId: number) => `/api/admin/programs/${programId}`,
  patchProgramStatus: (programId: number) => `/api/admin/programs/${programId}/status`,
  deleteProgram: (programId: number) => `/api/admin/programs/${programId}`,
} as const;
