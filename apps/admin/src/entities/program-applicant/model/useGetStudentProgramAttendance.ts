'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { programApplicantUrl } from '../api/endpoints';
import { programApplicantQueryKeys } from './queryKeys';
import type { StudentProgramAttendanceType } from './types';

export const useGetStudentProgramAttendance = (userId?: number) =>
  useQuery({
    queryKey: programApplicantQueryKeys.getStudentAttendance(userId),
    queryFn: async () => {
      const response = await get<ApiResponseType<StudentProgramAttendanceType[]>>(
        programApplicantUrl.getStudentAttendance(userId ?? 0),
      );

      return response.data;
    },
    enabled: userId !== undefined,
  });
