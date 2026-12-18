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
  // 삭제할 기존 첨부파일 id
  removeAttachmentIds: number[];
}

export const usePatchProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId, body, removeAttachmentIds }: PatchProgramParamsType) => {
      const response = await patch<ApiResponseType<AdminProgramDetailType>>(
        adminProgramUrl.patchProgram(programId),
        toProgramFormData(body, { removeAttachmentIds }),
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
