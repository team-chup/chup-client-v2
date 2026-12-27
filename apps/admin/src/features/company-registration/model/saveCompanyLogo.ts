import { del, put } from '@chup/core/shared';

import { adminCompanyUrl } from '@/entities/company';

import type { CompanyLogoChangeType } from './companyLogoChange';
import { CompanyLogoSaveError } from './companySaveError';

// 로고(최대 5MB) 업로드는 기본 timeout(10초)보다 오래 걸릴 수 있다
const COMPANY_LOGO_UPLOAD_TIMEOUT = 60 * 1000;

export const saveCompanyLogo = async (companyId: number, logoChange: CompanyLogoChangeType) => {
  try {
    if (logoChange.action === 'UPLOAD') {
      const formData = new FormData();

      formData.append('file', logoChange.file);
      await put<void>(adminCompanyUrl.putCompanyLogo(companyId), formData, {
        timeout: COMPANY_LOGO_UPLOAD_TIMEOUT,
      });
    }
    if (logoChange.action === 'DELETE')
      await del<void>(adminCompanyUrl.deleteCompanyLogo(companyId));
  } catch (error) {
    throw new CompanyLogoSaveError(companyId, error);
  }
};
