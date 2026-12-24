'use client';

import { type ApiResponseType, post } from '@chup/core/shared';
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

interface PostCompanyParamsType {
  body: CompanyRegistrationReqType;
  logoChange: CompanyLogoChangeType;
}

export const usePostCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ body, logoChange }: PostCompanyParamsType) => {
      const response = await post<ApiResponseType<AdminCompanyDetailType>>(
        adminCompanyUrl.postCompany(),
        toCompanyRequest(body),
      );

      await saveCompanyLogo(response.data.id, logoChange);

      return response.data;
    },
    onSuccess: () => toast.success('기업이 등록되었습니다.'),
    // 로고만 실패해도 기업은 이미 등록됐으므로 성공·실패와 관계없이 목록을 갱신한다
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminCompanyQueryKeys.all() }),
  });
};
