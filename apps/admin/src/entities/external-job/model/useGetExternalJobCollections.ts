'use client';

import { type ApiResponseType, get } from '@chup/core/shared';
import { useQuery } from '@tanstack/react-query';

import { adminExternalJobUrl } from '../api/endpoints';
import { adminExternalJobQueryKeys } from './queryKeys';
import type { ExternalJobCollectionType } from './types';

// 최근 수집 이력. 서버가 최신순으로 준다고 가정한다
export const useGetExternalJobCollections = () =>
  useQuery({
    queryKey: adminExternalJobQueryKeys.getCollections(),
    queryFn: async () => {
      const response = await get<ApiResponseType<ExternalJobCollectionType[]>>(
        adminExternalJobUrl.getExternalJobCollections(),
      );

      return response.data;
    },
  });
