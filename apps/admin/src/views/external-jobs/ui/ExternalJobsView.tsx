'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Badge, Button, Card, CardContent, cn, Input } from '@chup/ui';
import { CircleAlert, ExternalLink, Inbox, Loader2, Search, Settings } from 'lucide-react';

import {
  EXTERNAL_PLATFORM_META,
  EXTERNAL_PLATFORMS,
  ExternalJobStatusBadge,
  ExternalPlatformBadge,
  type ExternalPlatformType,
  formatExternalJobDate,
  isHttpUrl,
  useGetAdminExternalJobs,
} from '@/entities/external-job';
import { ExternalJobCollectButton } from '@/features/external-job-collection';
import { ExternalJobCompanyMatchButton } from '@/features/external-job-company-match';
import { ExternalJobVisibilityButton } from '@/features/external-job-visibility';

import {
  EXTERNAL_JOB_VISIBILITY_FILTER_META,
  EXTERNAL_JOB_VISIBILITY_FILTERS,
  type ExternalJobVisibilityFilterType,
  filterExternalJobs,
} from '../model/filters';
import FilterChipGroup from './FilterChipGroup';

const TABLE_COLUMN_COUNT = 8;

const PLATFORM_OPTIONS = EXTERNAL_PLATFORMS.map((platform) => ({
  value: platform,
  label: EXTERNAL_PLATFORM_META[platform].label,
}));

const VISIBILITY_OPTIONS = EXTERNAL_JOB_VISIBILITY_FILTERS.map((visibility) => ({
  value: visibility,
  label: EXTERNAL_JOB_VISIBILITY_FILTER_META[visibility].label,
}));

const ExternalJobsView = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [platform, setPlatform] = useState<ExternalPlatformType | undefined>(undefined);
  const [visibility, setVisibility] = useState<ExternalJobVisibilityFilterType | undefined>(
    undefined,
  );
  const { data: jobs = [], isError, isPending } = useGetAdminExternalJobs();
  const filteredJobs = filterExternalJobs(jobs, { keyword, platform, visibility });
  const unmatchedCount = jobs.filter((job) => !job.company).length;

  // 칩의 개수는 다른 조건만 반영해 그 칩을 골랐을 때의 결과를 미리 보여준다
  const countByPlatform = (option?: ExternalPlatformType) =>
    filterExternalJobs(jobs, { keyword, platform: option, visibility }).length;
  const countByVisibility = (option?: ExternalJobVisibilityFilterType) =>
    filterExternalJobs(jobs, { keyword, platform, visibility: option }).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary text-sm font-semibold">외부 공고 관리</p>
          <h1 className="mt-1 text-3xl font-bold">수집된 외부 공고를 관리하세요</h1>
          <p className="text-muted-foreground mt-2">
            잡코리아·원티드·사람인에서 수집한 공고의 노출 여부와 기업 매칭을 관리할 수 있어요.
            마감일이 지나거나 원문이 내려간 공고는 자동으로 마감돼요.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/external-jobs/settings" />}
          >
            <Settings />
            수집 설정
          </Button>
          <ExternalJobCollectButton />
        </div>
      </div>
      {unmatchedCount > 0 && (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <CircleAlert className="size-4" />
          기업이 매칭되지 않은 공고가 {unmatchedCount}건 있어요. 매칭하면 기업 유형 배지와 기업
          정보가 함께 노출돼요.
        </p>
      )}
      <Card className="p-0">
        <CardContent className="p-0">
          <div className="flex items-center gap-3 border-b p-4">
            <Search className="text-muted-foreground size-4" />
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
              placeholder="공고 제목이나 회사명으로 검색"
              aria-label="외부 공고 검색"
            />
          </div>
          <div className="flex flex-col gap-3 border-b p-4">
            <FilterChipGroup
              label="플랫폼"
              options={PLATFORM_OPTIONS}
              value={platform}
              onChange={setPlatform}
              countOf={countByPlatform}
            />
            <FilterChipGroup
              label="노출 여부"
              options={VISIBILITY_OPTIONS}
              value={visibility}
              onChange={setVisibility}
              countOf={countByVisibility}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-240 text-sm">
              <thead className="bg-secondary/60 text-muted-foreground text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">플랫폼</th>
                  <th className="px-5 py-3 font-medium">회사명</th>
                  <th className="px-5 py-3 font-medium">공고 제목</th>
                  <th className="px-5 py-3 font-medium">마감일</th>
                  <th className="px-5 py-3 font-medium">수집일</th>
                  <th className="px-5 py-3 font-medium">상태</th>
                  <th className="px-5 py-3 font-medium">노출</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isPending && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Loader2 className="mr-2 inline size-4 animate-spin" />
                      외부 공고를 불러오는 중이에요.
                    </td>
                  </tr>
                )}
                {isError && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <CircleAlert className="mr-2 inline size-4" />
                      외부 공고를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
                    </td>
                  </tr>
                )}
                {!isPending && !isError && filteredJobs.length === 0 && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Inbox className="mr-2 inline size-4" />
                      {keyword.trim() || platform || visibility
                        ? '조건에 맞는 공고가 없어요.'
                        : '수집된 외부 공고가 없어요.'}
                    </td>
                  </tr>
                )}
                {filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    className={cn('border-t', job.status === 'CLOSED' && 'text-muted-foreground')}
                  >
                    <td className="px-5 py-4">
                      <ExternalPlatformBadge platform={job.platform} />
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{job.company?.name ?? job.companyName}</p>
                      {job.company ? (
                        job.company.name !== job.companyName && (
                          <p className="text-muted-foreground mt-0.5 text-xs">
                            원문: {job.companyName}
                          </p>
                        )
                      ) : (
                        <Badge variant="outline" className="mt-1">
                          매칭 안 됨
                        </Badge>
                      )}
                    </td>
                    <td className="max-w-80 px-5 py-4">
                      {isHttpUrl(job.externalUrl) ? (
                        <a
                          href={job.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium hover:underline"
                        >
                          <span className="line-clamp-2">{job.title}</span>
                          <ExternalLink className="size-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="line-clamp-2 font-medium">{job.title}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 tabular-nums">
                      {job.recruitEnd ? formatExternalJobDate(job.recruitEnd) : '상시'}
                    </td>
                    <td className="px-5 py-4 tabular-nums">
                      {formatExternalJobDate(job.collectedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <ExternalJobStatusBadge job={job} />
                    </td>
                    <td className="px-5 py-4">
                      <ExternalJobVisibilityButton job={job} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <ExternalJobCompanyMatchButton job={job} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExternalJobsView;
