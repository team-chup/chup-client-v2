'use client';

import { type ApiResponseType, patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type AdminCompanyDetailType,
  adminCompanyQueryKeys,
  adminCompanyUrl,
} from '@/entities/company';

import type { CompanyLogoChangeType } from './companyLogoChange';
import { saveCompanyLogo } from './saveCompanyLogo';
import type { CompanyRegistrationReqType } from './schema';
import { toCompanyRequest } from './toCompanyRequest';

interface PatchCompanyParamsType {
  companyId: number;
  body: CompanyRegistrationReqType;
  logoChange: CompanyLogoChangeType;
}

export const usePatchCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ companyId, body, logoChange }: PatchCompanyParamsType) => {
      const response = await patch<ApiResponseType<AdminCompanyDetailType>>(
        adminCompanyUrl.patchCompany(companyId),
        toCompanyRequest(body),
      );

      await saveCompanyLogo(companyId, logoChange);

      return response.data;
    },
    onSuccess: () => toast.success('기업 정보가 수정되었습니다.'),
    // 로고만 실패해도 기업 정보는 이미 수정됐으므로 성공·실패와 관계없이 목록을 갱신한다
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminCompanyQueryKeys.all() }),
  });
};
