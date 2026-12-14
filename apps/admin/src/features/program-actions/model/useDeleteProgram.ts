'use client';

import { del } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys, adminProgramUrl } from '@/entities/program';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (programId: number) => {
      await del<void>(adminProgramUrl.deleteProgram(programId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success('프로그램이 삭제되었습니다.');
    },
    // 목록을 본 뒤 신청자가 생기면 서버가 삭제를 거절하므로(예: 409) 목록을 다시 불러와 취소 안내로 넘어가게 한다
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.error(getServerValidationError(error).message ?? '프로그램 삭제에 실패했습니다.');
    },
  });
};
