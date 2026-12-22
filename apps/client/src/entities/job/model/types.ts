import type { CompanyCategoryType } from '@/entities/company/@x/job';

export type EmploymentType =
  'FULL_TIME' | 'CONTRACT' | 'INTERN' | 'INDUSTRIAL_FUNCTIONAL_PERSONNEL';

export type JobStatusType = 'RECRUITING' | 'CLOSED';

export type JobSortType = 'deadline_asc';

// 교내 공고는 서비스 안에서 지원하고, 외부 공고는 외부 플랫폼 원문에서 지원한다
export type JobPostingSourceType = 'INTERNAL' | 'EXTERNAL';

export type ExternalPlatformType = 'JOBKOREA' | 'WANTED' | 'SARAMIN' | 'ETC';

export interface GetJobsParamsType {
  q?: string;
  position?: string;
  employmentType?: EmploymentType;
  sort?: JobSortType;
  // 비어 있으면 기업 유형으로 거르지 않는다
  companyTypes?: CompanyCategoryType[];
  source?: JobPostingSourceType;
}

export interface JobPostingSummaryType {
  id: number;
  companyName: string;
  companyType: CompanyCategoryType;
  source: JobPostingSourceType;
  // 교내 공고는 null
  sourcePlatform: ExternalPlatformType | null;
  externalUrl: string | null;
  employmentType: EmploymentType;
  recruitEnd: string;
  positions: JobPositionType[];
}

export interface JobPositionType {
  id: number;
  name: string;
}

export interface AttachmentType {
  id: number;
  fileName: string;
}

// 공고에 연결된 기업 정보. 소개·홈페이지는 입력하지 않았으면 null
export interface JobCompanyInfoType {
  id: number;
  introduction: string | null;
  homepageUrl: string | null;
}

export interface JobPostingDetailType extends JobPostingSummaryType {
  // 외부 공고 수집일. 교내 공고는 null
  collectedAt: string | null;
  description: string;
  recruitStart: string;
  status: JobStatusType;
  createdAt: string;
  // 연결된 기업이 없으면 null
  company: JobCompanyInfoType | null;
  attachments: AttachmentType[];
}

export const employmentTypeMeta: Record<EmploymentType, { label: string }> = {
  FULL_TIME: { label: '정규직' },
  CONTRACT: { label: '계약직' },
  INTERN: { label: '인턴' },
  INDUSTRIAL_FUNCTIONAL_PERSONNEL: { label: '산업기능요원' },
};

export const jobPostingSourceMeta: Record<JobPostingSourceType, { label: string }> = {
  INTERNAL: { label: '교내 공고' },
  EXTERNAL: { label: '외부 공고' },
};

export const externalPlatformMeta: Record<ExternalPlatformType, { label: string }> = {
  JOBKOREA: { label: '잡코리아' },
  WANTED: { label: '원티드' },
  SARAMIN: { label: '사람인' },
  ETC: { label: '기타' },
};
