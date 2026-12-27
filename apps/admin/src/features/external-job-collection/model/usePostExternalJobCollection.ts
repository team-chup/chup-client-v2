'use client';

import { post } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminExternalJobQueryKeys, adminExternalJobUrl } from '@/entities/external-job';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

// 수집은 수 분이 걸릴 수 있어 응답을 기다리면 중간 프록시 타임아웃에 먼저 끊긴다.
// 서버는 수집을 시작만 하고 202로 응답하며, 결과(신규·갱신·실패 건수)는 수집 이력으로 확인한다
export const usePostExternalJobCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await post<void>(adminExternalJobUrl.postExternalJobCollection());
    },
    onSuccess: () => {
      // 시작 직후 이미 반영된 공고·이력이 있을 수 있어 목록을 갱신한다
      queryClient.invalidateQueries({ queryKey: adminExternalJobQueryKeys.all() });
      toast.success('수집을 시작했어요. 결과는 수집 설정의 수집 이력에서 확인할 수 있어요.');
    },
    // 이미 수집 중이면 서버가 거절하므로(예: 409) 서버가 준 사유가 있으면 그대로 보여준다
    onError: (error) =>
      toast.error(
        getServerValidationError(error).message ?? '외부 공고 수집을 시작하지 못했습니다.',
      ),
  });
};
