'use client';

import { useState } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { Button, Input, Tabs, TabsList, TabsTrigger } from '@chup/ui';
import { CircleAlert, Inbox, Loader2, Search, SlidersHorizontal } from 'lucide-react';

import { COMPANY_CATEGORY_META, type CompanyCategoryType } from '@/entities/company';
import {
  type EmploymentType,
  JobCard,
  jobPostingSourceMeta,
  type JobPostingSourceType,
  useGetJobs,
} from '@/entities/job';
import { GA_EVENT, trackEvent } from '@/shared/lib/analytics';
import { JobDetail } from '@/widgets/job-detail';

const employmentItems: { label: string; value?: EmploymentType }[] = [
  { label: '전체' },
  { label: '정규직', value: 'FULL_TIME' },
  { label: '인턴', value: 'INTERN' },
  { label: '계약직', value: 'CONTRACT' },
  { label: '산업기능요원', value: 'INDUSTRIAL_FUNCTIONAL_PERSONNEL' },
];

type SourceTabType = 'ALL' | JobPostingSourceType;

const sourceTabs: { label: string; value: SourceTabType }[] = [
  { label: '전체', value: 'ALL' },
  { label: jobPostingSourceMeta.INTERNAL.label, value: 'INTERNAL' },
  { label: jobPostingSourceMeta.EXTERNAL.label, value: 'EXTERNAL' },
];

const companyCategories = Object.keys(COMPANY_CATEGORY_META) as CompanyCategoryType[];

const JobsView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobIdParam = Number(searchParams.get('jobId'));
  const selectedJobId = Number.isInteger(jobIdParam) && jobIdParam > 0 ? jobIdParam : null;

  const [query, setQuery] = useState<string>('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>();
  const [isDeadlineAscending, setIsDeadlineAscending] = useState<boolean>(false);
  const [source, setSource] = useState<SourceTabType>('ALL');
  // 아무것도 고르지 않으면 전체 유형을 보여준다
  const [companyTypes, setCompanyTypes] = useState<CompanyCategoryType[]>([]);
  const {
    data: jobs,
    isError,
    isPending,
  } = useGetJobs({
    q: query,
    employmentType,
    sort: isDeadlineAscending ? 'deadline_asc' : undefined,
    companyTypes,
    source: source === 'ALL' ? undefined : source,
  });

  // 서버는 기본 정렬에서만 MOU 공고를 위에 고정한다. MOU를 걸러낸 조합에서는 안내하지 않는다
  const isMouPinned =
    !isDeadlineAscending && (companyTypes.length === 0 || companyTypes.includes('MOU'));

  const handleSourceChange = (nextSource: SourceTabType) => {
    setSource(nextSource);
    trackEvent(GA_EVENT.filterJobs, { source: nextSource });
  };

  const handleCompanyTypesChange = (nextCompanyTypes: CompanyCategoryType[]) => {
    setCompanyTypes(nextCompanyTypes);
    trackEvent(GA_EVENT.filterJobs, {
      company_types: nextCompanyTypes.length > 0 ? nextCompanyTypes.join(',') : 'ALL',
    });
  };

  // 선택 순서와 관계없이 같은 조합이면 같은 쿼리 키가 되도록 정해진 순서로 담는다
  const handleCompanyTypeToggle = (companyType: CompanyCategoryType) => {
    const isSelected = companyTypes.includes(companyType);
    const nextCompanyTypes = companyCategories.filter((category) =>
      category === companyType ? !isSelected : companyTypes.includes(category),
    );
    // 모든 유형을 고르면 전체와 같으므로 전체로 되돌려 버튼 상태와 쿼리 키를 맞춘다
    handleCompanyTypesChange(
      nextCompanyTypes.length === companyCategories.length ? [] : nextCompanyTypes,
    );
  };

  // 상세를 URL(`/jobs?jobId=`)과 동기화해 Discord 알림 등 외부 링크로 공고를 바로 열 수 있게 한다
  const handleSelectedJobChange = (jobId: number | null) => {
    const params = new URLSearchParams(searchParams);
    if (jobId) params.set('jobId', String(jobId));
    else params.delete('jobId');
    router.replace(params.size > 0 ? `/jobs?${params}` : '/jobs', { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-primary text-sm font-semibold">채용 공고</p>
        <h1 className="mt-1 text-3xl font-bold">나에게 맞는 기회를 찾아보세요</h1>
        <p className="text-muted-foreground mt-2">
          학교로 전달된 모든 공고를 빠르게 확인할 수 있어요.
        </p>
      </div>
      <Tabs value={source} onValueChange={(value) => handleSourceChange(value as SourceTabType)}>
        <TabsList>
          {sourceTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="px-3">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="bg-card flex flex-col gap-4 rounded-2xl border p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onBlur={() => query && trackEvent(GA_EVENT.searchJobs, { query })}
              className="pl-9"
              placeholder="회사명 또는 포지션 검색"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {employmentItems.map((item) => (
              <Button
                key={item.label}
                size="sm"
                variant={employmentType === item.value ? 'default' : 'outline'}
                onClick={() => {
                  setEmploymentType(item.value);
                  trackEvent(GA_EVENT.filterJobs, { employment_type: item.value ?? 'ALL' });
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <p className="text-muted-foreground shrink-0 text-sm font-medium sm:w-16">기업 유형</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={companyTypes.length === 0 ? 'default' : 'outline'}
              aria-pressed={companyTypes.length === 0}
              onClick={() => handleCompanyTypesChange([])}
            >
              전체
            </Button>
            {companyCategories.map((companyType) => {
              const isSelected = companyTypes.includes(companyType);

              return (
                <Button
                  key={companyType}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  aria-pressed={isSelected}
                  onClick={() => handleCompanyTypeToggle(companyType)}
                >
                  {COMPANY_CATEGORY_META[companyType].label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          총 <strong className="text-foreground">{jobs?.length ?? 0}개</strong>의 공고
          {isMouPinned && ' · MOU 기업 공고를 먼저 보여드려요'}
        </p>
        <Button
          variant={isDeadlineAscending ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => {
            setIsDeadlineAscending((currentSort) => !currentSort);
            trackEvent(GA_EVENT.sortJobs, {
              sort: isDeadlineAscending ? 'default' : 'deadline_asc',
            });
          }}
        >
          <SlidersHorizontal /> 마감 임박순
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isPending && (
          <div className="text-muted-foreground col-span-full flex flex-col items-center gap-2 py-10 text-sm">
            <Loader2 className="size-5 animate-spin" />
            채용 공고를 불러오는 중이에요.
          </div>
        )}
        {isError && (
          <div className="text-muted-foreground col-span-full flex flex-col items-center gap-2 py-10 text-sm">
            <CircleAlert className="size-5" />
            채용 공고를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
          </div>
        )}
        {!isPending && !isError && jobs?.length === 0 && (
          <div className="text-muted-foreground col-span-full flex flex-col items-center gap-2 py-10 text-sm">
            <Inbox className="size-5" />
            조건에 맞는 채용 공고가 없어요.
          </div>
        )}
        {jobs?.map((job) => (
          <JobCard key={job.id} job={job} onOpen={handleSelectedJobChange} />
        ))}
      </div>
      {selectedJobId && (
        <JobDetail
          key={selectedJobId}
          jobId={selectedJobId}
          onClose={() => handleSelectedJobChange(null)}
        />
      )}
    </div>
  );
};

export default JobsView;
