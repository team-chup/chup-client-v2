import { API_BASE_URL } from '@chup/core/shared';

import type { GetJobsParamsType } from '../model/types';

export const jobUrl = {
  getJobs: (params: GetJobsParamsType = {}) => {
    const searchParams = new URLSearchParams();

    if (params.q) searchParams.set('q', params.q);
    if (params.position) searchParams.set('position', params.position);
    if (params.employmentType) searchParams.set('employmentType', params.employmentType);
    if (params.sort) searchParams.set('sort', params.sort);
    // 서버가 List로 받으므로 유형마다 같은 키를 반복해 보낸다
    params.companyTypes?.forEach((companyType) => searchParams.append('companyTypes', companyType));
    if (params.source) searchParams.set('source', params.source);

    const queryString = searchParams.toString();

    return queryString ? `/api/jobs?${queryString}` : '/api/jobs';
  },
  getJob: (jobId: number) => `/api/jobs/${jobId}`,
  getAttachment: (jobId: number, fileId: number) =>
    `${API_BASE_URL}/api/jobs/${jobId}/attachments/${fileId}`,
} as const;
