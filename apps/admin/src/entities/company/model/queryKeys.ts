export const adminCompanyQueryKeys = {
  all: () => ['admin-companies'] as const,
  getCompanies: () => ['admin-companies', 'list'] as const,
} as const;
