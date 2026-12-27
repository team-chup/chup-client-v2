'use client';

import { patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminExternalJobQueryKeys, adminExternalJobUrl } from '@/entities/external-job';

interface PatchExternalJobCompanyParamsType {
  externalJobId: number;
  // null이면 매칭을 해제한다
  companyId: number | null;
}

export const usePatchExternalJobCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ externalJobId, companyId }: PatchExternalJobCompanyParamsType) => {
      await patch<void>(adminExternalJobUrl.patchExternalJobCompany(externalJobId), {
        companyId,
      });
    },
    onSuccess: (_, { companyId }) => {
      queryClient.invalidateQueries({ queryKey: adminExternalJobQueryKeys.all() });
      toast.success(companyId ? '기업 매칭을 저장했어요.' : '기업 매칭을 해제했어요.');
    },
  });
};
