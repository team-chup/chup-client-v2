'use client';

import { del } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys, adminProgramUrl } from '@/entities/program';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface DeleteProgramParamsType {
  programId: number;
}

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId }: DeleteProgramParamsType) => {
      await del<void>(adminProgramUrl.deleteProgram(programId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      // 서버 응답에 삭제·취소 구분이 없고 목록을 연 뒤 신청자가 바뀔 수 있어 두 경우를 모두 안내한다
      toast.success(
        '삭제 요청을 처리했습니다. 신청 내역이 있는 프로그램은 삭제되지 않고 취소됩니다.',
      );
    },
    // 다른 관리자가 먼저 삭제했을 수 있어(404) 목록을 다시 불러와 맞춘다
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.error(getServerValidationError(error).message ?? '프로그램 삭제에 실패했습니다.');
    },
  });
};
