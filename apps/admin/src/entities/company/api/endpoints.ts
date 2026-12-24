export const adminCompanyUrl = {
  // 목록·삭제는 서버 계약과 아직 맞추지 않은 가정 경로다
  getCompanies: () => '/api/admin/companies',
  deleteCompany: (companyId: number) => `/api/admin/companies/${companyId}`,
  // 관리자 전용 상세 API가 없어 학생 앱과 같은 기업 상세를 수정 초기값으로 쓴다
  getCompany: (companyId: number) => `/api/companies/${companyId}`,
  postCompany: () => '/api/admin/companies',
  patchCompany: (companyId: number) => `/api/admin/companies/${companyId}`,
  putCompanyLogo: (companyId: number) => `/api/admin/companies/${companyId}/logo`,
  deleteCompanyLogo: (companyId: number) => `/api/admin/companies/${companyId}/logo`,
} as const;
