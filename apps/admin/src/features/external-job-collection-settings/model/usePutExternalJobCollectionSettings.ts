'use client';

import { type ApiResponseType, put } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  adminExternalJobQueryKeys,
  adminExternalJobUrl,
  type ExternalJobCollectionSettingsType,
} from '@/entities/external-job';

import type { ExternalJobCollectionSettingsReqType } from './schema';

export const usePutExternalJobCollectionSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ExternalJobCollectionSettingsReqType) => {
      const response = await put<ApiResponseType<ExternalJobCollectionSettingsType>>(
        adminExternalJobUrl.putExternalJobCollectionSettings(),
        body,
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: adminExternalJobQueryKeys.getCollectionSettings(),
      });
      toast.success('수집 설정을 저장했어요.');
    },
  });
};
