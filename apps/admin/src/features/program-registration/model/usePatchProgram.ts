'use client';

import { type ApiResponseType, patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type AdminProgramDetailType,
  adminProgramQueryKeys,
  adminProgramUrl,
} from '@/entities/program';

import { PROGRAM_UPLOAD_TIMEOUT } from './programAttachment';
import type { ProgramRegistrationReqType } from './schema';
import { toProgramFormData } from './toProgramFormData';

interface PatchProgramParamsType {
  programId: number;
  body: ProgramRegistrationReqType;
  retainedAttachmentIds: number[];
}

export const usePatchProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId, body, retainedAttachmentIds }: PatchProgramParamsType) => {
      const response = await patch<ApiResponseType<AdminProgramDetailType>>(
        adminProgramUrl.patchProgram(programId),
        toProgramFormData(body, retainedAttachmentIds),
        { timeout: PROGRAM_UPLOAD_TIMEOUT },
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success('프로그램이 수정되었습니다.');
    },
  });
};
