import { API_BASE_URL } from '@chup/core/shared';

// 서버는 로고 주소를 `/api`부터 주므로, 브라우저가 직접 요청하도록 API 서버 origin을 붙인다
export const getCompanyLogoSrc = (logoUrl: string) => `${API_BASE_URL ?? ''}${logoUrl}`;
