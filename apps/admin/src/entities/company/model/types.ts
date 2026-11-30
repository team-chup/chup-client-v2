export type CompanyCategoryType =
  'MOU' | 'GENERAL' | 'PUBLIC_CORPORATION' | 'PUBLIC_INSTITUTION' | 'FOREIGN' | 'ETC';

// 백엔드 기업 API가 아직 없어 가정한 응답 형태다. 확정되면 필드명을 맞춘다
export interface AdminCompanyType {
  id: number;
  name: string;
  type: CompanyCategoryType;
  jobPostingCount: number;
  // MOU 협약 만료일(YYYY-MM-DD). MOU 기업이 아니면 null
  mouEndDate: string | null;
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
