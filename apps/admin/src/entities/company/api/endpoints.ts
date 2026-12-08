// 백엔드 기업 API가 아직 없어 가정한 계약이다. 확정되면 경로를 맞춘다
export const adminCompanyUrl = {
  getCompanies: () => '/api/admin/companies',
  deleteCompany: (companyId: number) => `/api/admin/companies/${companyId}`,
} as const;
