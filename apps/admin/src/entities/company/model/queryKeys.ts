export const adminCompanyQueryKeys = {
  all: () => ['admin-companies'] as const,
  getCompanies: () => ['admin-companies', 'list'] as const,
  getCompany: (companyId?: number) => ['admin-companies', 'detail', companyId] as const,
} as const;
