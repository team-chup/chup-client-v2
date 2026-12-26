export type CompanyCategoryType =
  'MOU' | 'GENERAL' | 'PUBLIC_CORPORATION' | 'PUBLIC_INSTITUTION' | 'FOREIGN' | 'ETC';

// 목록 응답은 서버 계약(CompanyResponse)과 아직 맞추지 않은 가정 형태다
export interface AdminCompanyType {
  id: number;
  name: string;
  type: CompanyCategoryType;
  jobPostingCount: number;
  // MOU 협약 만료일(YYYY-MM-DD). MOU 기업이 아니면 null
  mouEndDate: string | null;
}

// 서버 기업 상세(CompanyDetailResponse)·등록 결과(CompanyResponse)에 공통으로 있는 필드
export interface AdminCompanyDetailType {
  id: number;
  name: string;
  type: CompanyCategoryType;
  introduction: string | null;
  homepageUrl: string | null;
  // 로고 조회 API 경로(`/api`부터). 로고가 없으면 null
  logoUrl: string | null;
  // MOU 협약 기간(YYYY-MM-DD). MOU 기업이 아니거나 입력하지 않았으면 null
  mouStart: string | null;
  mouEnd: string | null;
}

export const COMPANY_CATEGORY_META: Record<CompanyCategoryType, { label: string }> = {
  MOU: { label: 'MOU' },
  GENERAL: { label: '일반' },
  PUBLIC_CORPORATION: { label: '공기업' },
  PUBLIC_INSTITUTION: { label: '공공기관' },
  FOREIGN: { label: '외국계' },
  ETC: { label: '기타' },
};

export const COMPANY_CATEGORIES = Object.keys(COMPANY_CATEGORY_META) as CompanyCategoryType[];
