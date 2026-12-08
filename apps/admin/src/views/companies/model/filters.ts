import type { AdminCompanyType, CompanyCategoryType } from '@/entities/company';

export interface CompanyFiltersType {
  keyword: string;
  type?: CompanyCategoryType;
}

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

// 서버 목록 API가 검색·필터를 지원하는지 확정되지 않아 클라이언트에서 거른다
export const filterCompanies = (
  companies: AdminCompanyType[],
  { keyword, type }: CompanyFiltersType,
) => {
  const normalizedKeyword = normalize(keyword);

  return companies.filter(
    (company) =>
      (!type || company.type === type) &&
      (!normalizedKeyword || normalize(company.name).includes(normalizedKeyword)),
  );
};
