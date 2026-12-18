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
    // 수정 폼 초기값으로 쓰여 캐시가 남아 있어도 진입할 때마다 최신 상세를 다시 받는다
    refetchOnMount: 'always',
  });
