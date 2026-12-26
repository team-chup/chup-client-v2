'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminExternalJobUrl } from '../api/endpoints';
import { adminExternalJobQueryKeys } from './queryKeys';
import type { AdminExternalJobType } from './types';

export const useGetAdminExternalJobs = () =>
  useQuery({
    queryKey: adminExternalJobQueryKeys.getExternalJobs(),
    queryFn: async () => {
      const response = await get<ApiResponseType<AdminExternalJobType[]>>(
        adminExternalJobUrl.getExternalJobs(),
      );

      return response.data;
    },
  });
