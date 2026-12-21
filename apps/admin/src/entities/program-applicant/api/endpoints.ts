import { API_BASE_URL } from '@chup/core/shared';

export const programApplicantUrl = {
  getApplicants: (programId: number) => `/api/admin/programs/${programId}/applicants`,
  postApplicant: (programId: number) => `/api/admin/programs/${programId}/applicants`,
  patchApplicantSelection: (programId: number, applicationId: number) =>
    `/api/admin/programs/${programId}/applicants/${applicationId}/selection`,
  patchApplicantAttendance: (programId: number, applicationId: number) =>
    `/api/admin/programs/${programId}/applicants/${applicationId}/attendance`,
  // 브라우저가 직접 내려받으므로 API 서버 origin을 붙인다
  getApplicantsExcel: (programId: number) =>
    `${API_BASE_URL}/api/admin/programs/${programId}/applicants/export`,
  getStudentAttendance: (userId: number) => `/api/admin/users/${userId}/program-attendance`,
} as const;
