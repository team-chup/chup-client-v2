'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { programApplicantUrl } from '../api/endpoints';
import { programApplicantQueryKeys } from './queryKeys';
import type { StudentProgramHistoryType } from './types';

export const useGetStudentProgramHistory = (userId?: number) =>
  useQuery({
    queryKey: programApplicantQueryKeys.getStudentHistory(userId),
    queryFn: async () => {
      const response = await get<ApiResponseType<StudentProgramHistoryType[]>>(
        programApplicantUrl.getStudentHistory(userId ?? 0),
      );

      return response.data;
    },
    enabled: userId !== undefined,
  });
