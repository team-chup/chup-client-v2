export interface ExternalApplicationPrefillType {
  companyName: string;
  sourcePlatform: string;
}

interface SearchParamsReaderType {
  get: (name: string) => string | null;
}

const APPLICATIONS_PATH = '/applications';
const REGISTER_PARAM = 'register';
const REGISTER_EXTERNAL = 'external';

// 외부 공고 상세에서 지원 현황으로 넘어갈 때 등록 폼을 열고 회사명·플랫폼을 채워 두는 주소
export const getExternalApplicationRegistrationHref = ({
  companyName,
  sourcePlatform,
}: ExternalApplicationPrefillType) => {
  const params = new URLSearchParams({ [REGISTER_PARAM]: REGISTER_EXTERNAL });
  if (companyName) params.set('companyName', companyName);
  if (sourcePlatform) params.set('sourcePlatform', sourcePlatform);

  return `${APPLICATIONS_PATH}?${params}`;
};

// 등록 폼을 열라는 주소가 아니면 null
export const parseExternalApplicationPrefill = (
  searchParams: SearchParamsReaderType,
): ExternalApplicationPrefillType | null => {
  if (searchParams.get(REGISTER_PARAM) !== REGISTER_EXTERNAL) return null;

  return {
    companyName: searchParams.get('companyName')?.trim() ?? '',
    sourcePlatform: searchParams.get('sourcePlatform')?.trim() ?? '',
  };
};
