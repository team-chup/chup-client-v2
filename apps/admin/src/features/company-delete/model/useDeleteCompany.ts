'use client';

import { del } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminCompanyQueryKeys, adminCompanyUrl } from '@/entities/company';

// 공고가 연결된 기업은 서버도 거절하므로(예: 409) 서버가 준 사유가 있으면 그대로 보여준다
const getErrorMessage = (error: Error) => {
  const data = (error as { response?: { data?: { message?: unknown } } }).response?.data;

  return typeof data?.message === 'string' ? data.message : '기업 삭제에 실패했습니다.';
};

export const useDeleteCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (companyId: number) => {
      await del<void>(adminCompanyUrl.deleteCompany(companyId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyQueryKeys.all() });
      toast.success('기업이 삭제되었습니다.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};
