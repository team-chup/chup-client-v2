'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminCompanyUrl } from '../api/endpoints';
import { adminCompanyQueryKeys } from './queryKeys';
import type { AdminCompanyType } from './types';

export const useGetAdminCompanies = () =>
  useQuery({
    queryKey: adminCompanyQueryKeys.getCompanies(),
    queryFn: async () => {
      const response = await get<ApiResponseType<AdminCompanyType[]>>(
        adminCompanyUrl.getCompanies(),
      );

      return response.data;
    },
  });
