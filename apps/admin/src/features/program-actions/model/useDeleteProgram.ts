'use client';

import { del } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys, adminProgramUrl } from '@/entities/program';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface DeleteProgramParamsType {
  programId: number;
  // 신청 내역이 있으면 서버가 삭제 대신 취소하므로 안내 문구를 고르는 데 쓴다
  hasApplicants: boolean;
}

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId }: DeleteProgramParamsType) => {
      await del<void>(adminProgramUrl.deleteProgram(programId));
    },
    onSuccess: (_, { hasApplicants }) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success(
        hasApplicants ? '신청 내역이 있어 프로그램을 취소했습니다.' : '프로그램이 삭제되었습니다.',
      );
    },
    // 다른 관리자가 먼저 삭제했을 수 있어(404) 목록을 다시 불러와 맞춘다
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.error(getServerValidationError(error).message ?? '프로그램 삭제에 실패했습니다.');
    },
  });
};
