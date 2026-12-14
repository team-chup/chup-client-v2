'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminProgramUrl } from '../api/endpoints';
import { adminProgramQueryKeys } from './queryKeys';
import type { AdminProgramDetailType } from './types';

export const useGetAdminProgram = (programId: number) =>
  useQuery({
    queryKey: adminProgramQueryKeys.getProgram(programId),
    queryFn: async () => {
      const response = await get<ApiResponseType<AdminProgramDetailType>>(
        adminProgramUrl.getProgram(programId),
      );

      return response.data;
    },
    enabled: programId > 0,
  });
