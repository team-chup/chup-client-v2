'use client';

import { patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminExternalJobQueryKeys, adminExternalJobUrl } from '@/entities/external-job';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface PatchExternalJobVisibilityParamsType {
  externalJobId: number;
  isVisible: boolean;
}

export const usePatchExternalJobVisibility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ externalJobId, isVisible }: PatchExternalJobVisibilityParamsType) => {
      await patch<void>(adminExternalJobUrl.patchExternalJobVisibility(externalJobId), {
        isVisible,
      });
    },
    onSuccess: (_, { isVisible }) => {
      queryClient.invalidateQueries({ queryKey: adminExternalJobQueryKeys.all() });
      toast.success(isVisible ? '공고를 학생 앱에 노출했어요.' : '공고를 학생 앱에서 숨겼어요.');
    },
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '노출 여부를 바꾸지 못했습니다.'),
  });
};
