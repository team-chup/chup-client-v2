'use client';

import { type ApiResponseType, patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  adminProgramQueryKeys,
  type AdminProgramType,
  adminProgramUrl,
  type ProgramStatusType,
} from '@/entities/program';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface PatchProgramStatusParamsType {
  programId: number;
  status: ProgramStatusType;
}

const STATUS_CHANGED_MESSAGE: Record<ProgramStatusType, string> = {
  RECRUITING: '프로그램을 모집중으로 변경했습니다.',
  CLOSED: '프로그램 모집을 마감했습니다.',
  FINISHED: '프로그램을 종료 처리했습니다.',
  CANCELED: '프로그램을 취소했습니다.',
};

export const usePatchProgramStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId, status }: PatchProgramStatusParamsType) => {
      const response = await patch<ApiResponseType<AdminProgramType>>(
        adminProgramUrl.patchProgramStatus(programId),
        { status },
      );

      return response.data;
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success(STATUS_CHANGED_MESSAGE[status]);
    },
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '프로그램 상태 변경에 실패했습니다.'),
  });
};
