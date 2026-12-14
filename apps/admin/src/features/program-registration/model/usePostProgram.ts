'use client';

import { type ApiResponseType, post } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type AdminProgramDetailType,
  adminProgramQueryKeys,
  adminProgramUrl,
} from '@/entities/program';

import type { ProgramRegistrationReqType } from './schema';
import { toProgramFormData } from './toProgramFormData';

export const usePostProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ProgramRegistrationReqType) => {
      const response = await post<ApiResponseType<AdminProgramDetailType>>(
        adminProgramUrl.postProgram(),
        toProgramFormData(body),
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success('프로그램이 등록되었습니다.');
    },
  });
};
