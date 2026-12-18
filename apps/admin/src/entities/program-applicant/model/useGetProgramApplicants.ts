'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { programApplicantUrl } from '../api/endpoints';
import { programApplicantQueryKeys } from './queryKeys';
import type { ProgramApplicantType } from './types';

export const useGetProgramApplicants = (programId: number) =>
  useQuery({
    queryKey: programApplicantQueryKeys.getApplicants(programId),
    queryFn: async () => {
      const response = await get<ApiResponseType<ProgramApplicantType[]>>(
        programApplicantUrl.getApplicants(programId),
      );

      return response.data;
    },
    enabled: programId > 0,
  });
