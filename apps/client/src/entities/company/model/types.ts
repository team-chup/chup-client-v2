// 서버 CompanyType. 이름이 TypeType이 되지 않도록 어드민과 같이 Category로 부른다
export type CompanyCategoryType =
  'MOU' | 'GENERAL' | 'PUBLIC_CORPORATION' | 'PUBLIC_INSTITUTION' | 'FOREIGN' | 'ETC';

export const COMPANY_CATEGORY_META: Record<CompanyCategoryType, { label: string }> = {
  MOU: { label: 'MOU' },
  GENERAL: { label: '일반' },
  PUBLIC_CORPORATION: { label: '공기업' },
  PUBLIC_INSTITUTION: { label: '공공기관' },
  FOREIGN: { label: '외국계' },
  ETC: { label: '기타' },
};
