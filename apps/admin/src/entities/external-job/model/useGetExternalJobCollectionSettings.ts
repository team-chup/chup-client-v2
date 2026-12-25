'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminExternalJobUrl } from '../api/endpoints';
import { adminExternalJobQueryKeys } from './queryKeys';
import type { ExternalJobCollectionSettingsType } from './types';

export const useGetExternalJobCollectionSettings = () =>
  useQuery({
    queryKey: adminExternalJobQueryKeys.getCollectionSettings(),
    queryFn: async () => {
      const response = await get<ApiResponseType<ExternalJobCollectionSettingsType>>(
        adminExternalJobUrl.getExternalJobCollectionSettings(),
      );

      return response.data;
    },
    // 설정 폼 초기값으로 쓰여 캐시가 남아 있어도 진입할 때마다 최신 설정을 다시 받는다
    refetchOnMount: 'always',
  });
