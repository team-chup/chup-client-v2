'use client';

import { type ApiResponseType, post } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  adminExternalJobQueryKeys,
  adminExternalJobUrl,
  type ExternalJobCollectionResultType,
} from '@/entities/external-job';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

import { formatCollectionResult } from './formatCollectionResult';

// 세 플랫폼을 차례로 수집해 기본 timeout(10초)보다 오래 걸릴 수 있다
const COLLECTION_TIMEOUT = 5 * 60 * 1000;

export const usePostExternalJobCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await post<ApiResponseType<ExternalJobCollectionResultType>>(
        adminExternalJobUrl.postExternalJobCollection(),
        undefined,
        { timeout: COLLECTION_TIMEOUT },
      );

      return response.data;
    },
    onSuccess: (result) => {
      const message = `수집을 마쳤어요. ${formatCollectionResult(result)}`;

      if (result.failedCount > 0) toast.warning(message);
      else toast.success(message);
    },
    // 수집이 일부만 끝나고 실패해도 이미 반영된 공고가 있을 수 있어 항상 목록을 갱신한다
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminExternalJobQueryKeys.all() }),
    // 이미 수집 중이면 서버가 거절하므로(예: 409) 서버가 준 사유가 있으면 그대로 보여준다
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '외부 공고를 수집하지 못했습니다.'),
  });
};
