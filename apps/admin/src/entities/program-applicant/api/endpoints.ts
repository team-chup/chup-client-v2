import { API_BASE_URL } from '@chup/core/shared';

// 백엔드 프로그램 신청자 API가 아직 없어 가정한 계약이다. 확정되면 경로를 맞춘다
export const programApplicantUrl = {
  getApplicants: (programId: number) => `/api/admin/programs/${programId}/applicants`,
  postApplicant: (programId: number) => `/api/admin/programs/${programId}/applicants`,
  patchApplicantStatus: (programId: number, applicationId: number) =>
    `/api/admin/programs/${programId}/applicants/${applicationId}/status`,
  // 브라우저가 직접 내려받으므로 API 서버 origin을 붙인다
  getApplicantsExcel: (programId: number) =>
    `${API_BASE_URL}/api/admin/programs/${programId}/applicants/excel`,
  getStudentHistory: (userId: number) => `/api/admin/students/${userId}/program-applications`,
} as const;
