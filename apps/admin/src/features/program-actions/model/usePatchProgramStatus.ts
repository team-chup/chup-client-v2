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
  OPEN: '프로그램을 모집중으로 변경했습니다.',
  CLOSED: '프로그램 모집을 마감했습니다.',
  ENDED: '프로그램을 종료 처리했습니다.',
  CANCELLED: '프로그램을 취소했습니다.',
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
    // 목록을 본 뒤 다른 관리자가 상태를 바꿨으면 서버가 거절(409)하므로 목록을 다시 불러와 맞춘다
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.error(getServerValidationError(error).message ?? '프로그램 상태 변경에 실패했습니다.');
    },
  });
};
