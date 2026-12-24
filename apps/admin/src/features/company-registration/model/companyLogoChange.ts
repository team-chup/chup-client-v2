export type CompanyLogoChangeType =
  { action: 'KEEP' } | { action: 'UPLOAD'; file: File } | { action: 'DELETE' };

interface GetCompanyLogoChangeParamsType {
  // 새로 고른 로고
  logo: File | null;
  hasExistingLogo: boolean;
  isExistingLogoRemoved: boolean;
}

// 로고는 기업 정보와 별도 API라 저장할 때 무엇을 요청할지 정한다. 새 로고 등록은 기존 로고를 교체한다
export const getCompanyLogoChange = ({
  logo,
  hasExistingLogo,
  isExistingLogoRemoved,
}: GetCompanyLogoChangeParamsType): CompanyLogoChangeType => {
  if (logo) return { action: 'UPLOAD', file: logo };
  if (hasExistingLogo && isExistingLogoRemoved) return { action: 'DELETE' };

  return { action: 'KEEP' };
};
