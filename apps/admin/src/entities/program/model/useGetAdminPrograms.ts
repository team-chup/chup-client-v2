'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminProgramUrl } from '../api/endpoints';
import { adminProgramQueryKeys } from './queryKeys';
import type { AdminProgramType } from './types';

export const useGetAdminPrograms = () =>
  useQuery({
    queryKey: adminProgramQueryKeys.getPrograms(),
    queryFn: async () => {
      const response = await get<ApiResponseType<AdminProgramType[]>>(
        adminProgramUrl.getPrograms(),
      );

      return response.data;
    },
  });
