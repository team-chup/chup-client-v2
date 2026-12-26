// 자동 수집 대상 플랫폼. 서버 ExternalPlatform의 ETC는 직접 등록한 외부 공고에만 쓰여 수집 목록에 오지 않는다
export type ExternalPlatformType = 'JOBKOREA' | 'WANTED' | 'SARAMIN';

export type ExternalJobStatusType = 'RECRUITING' | 'CLOSED';

// 자동 마감 사유. 마감일이 지났거나 원문이 내려갔을 때 서버가 마감 처리한다
export type ExternalJobClosedReasonType = 'DEADLINE_PASSED' | 'SOURCE_REMOVED';

export interface ExternalJobCompanyType {
  id: number;
  name: string;
}

// 백엔드 API가 아직 없어 가정한 응답 형태다. 확정되면 필드명을 맞춘다
export interface AdminExternalJobType {
  id: number;
  platform: ExternalPlatformType;
  // 플랫폼 원문의 공고 id. 같은 플랫폼·공고 id는 새로 등록하지 않고 갱신한다
  platformJobId: string;
  // 원문에 적힌 회사명
  companyName: string;
  // 매칭된 기업. 매칭되지 않았으면 null
  company: ExternalJobCompanyType | null;
  title: string;
  externalUrl: string;
  // 마감일(YYYY-MM-DD). 상시 채용이면 null
  recruitEnd: string | null;
  // 최초 수집 일시(ISO 8601)
  collectedAt: string;
  status: ExternalJobStatusType;
  // 모집 중이면 null
  closedReason: ExternalJobClosedReasonType | null;
  // 학생 앱 노출 여부
  isVisible: boolean;
}

// 수집 한 번의 결과. 수집은 비동기로 실행돼 수집 이력으로 확인한다
export interface ExternalJobCollectionResultType {
  newCount: number;
  updatedCount: number;
  failedCount: number;
}

export const EXTERNAL_PLATFORM_META: Record<ExternalPlatformType, { label: string }> = {
  JOBKOREA: { label: '잡코리아' },
  WANTED: { label: '원티드' },
  SARAMIN: { label: '사람인' },
};

export const EXTERNAL_PLATFORMS = Object.keys(EXTERNAL_PLATFORM_META) as ExternalPlatformType[];

export const EXTERNAL_JOB_CLOSED_REASON_META: Record<
  ExternalJobClosedReasonType,
  { label: string }
> = {
  DEADLINE_PASSED: { label: '마감일 지남' },
  SOURCE_REMOVED: { label: '원문 삭제' },
};
