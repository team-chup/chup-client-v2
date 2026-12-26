'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminCompanyUrl } from '../api/endpoints';
import { adminCompanyQueryKeys } from './queryKeys';
import type { AdminCompanyDetailType } from './types';

export const useGetAdminCompany = (companyId: number) =>
  useQuery({
    queryKey: adminCompanyQueryKeys.getCompany(companyId),
    queryFn: async () => {
      const response = await get<ApiResponseType<AdminCompanyDetailType>>(
        adminCompanyUrl.getCompany(companyId),
      );

      return response.data;
    },
    enabled: companyId > 0,
    // 수정 폼 초기값으로 쓰여 캐시가 남아 있어도 진입할 때마다 최신 상세를 다시 받는다
    refetchOnMount: 'always',
  });
