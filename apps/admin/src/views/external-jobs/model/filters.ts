import type { AdminExternalJobType, ExternalPlatformType } from '@/entities/external-job';

export type ExternalJobVisibilityFilterType = 'VISIBLE' | 'HIDDEN';

export interface ExternalJobFiltersType {
  keyword: string;
  platform?: ExternalPlatformType;
  visibility?: ExternalJobVisibilityFilterType;
}

export const EXTERNAL_JOB_VISIBILITY_FILTER_META: Record<
  ExternalJobVisibilityFilterType,
  { label: string }
> = {
  VISIBLE: { label: '노출 중' },
  HIDDEN: { label: '숨김' },
};

export const EXTERNAL_JOB_VISIBILITY_FILTERS = Object.keys(
  EXTERNAL_JOB_VISIBILITY_FILTER_META,
) as ExternalJobVisibilityFilterType[];

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

// 서버 목록 API가 검색·필터를 지원하는지 확정되지 않아 클라이언트에서 거른다
export const filterExternalJobs = (
  jobs: AdminExternalJobType[],
  { keyword, platform, visibility }: ExternalJobFiltersType,
) => {
  const normalizedKeyword = normalize(keyword);

  return jobs.filter(
    (job) =>
      (!platform || job.platform === platform) &&
      (!visibility || job.isVisible === (visibility === 'VISIBLE')) &&
      (!normalizedKeyword ||
        [job.title, job.companyName, job.company?.name ?? ''].some((value) =>
          normalize(value).includes(normalizedKeyword),
        )),
  );
};
