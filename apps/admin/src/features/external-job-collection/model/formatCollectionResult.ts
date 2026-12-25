import type { ExternalJobCollectionResultType } from '@/entities/external-job';

export const formatCollectionResult = ({
  newCount,
  updatedCount,
  failedCount,
}: ExternalJobCollectionResultType) =>
  `신규 ${newCount}건 · 갱신 ${updatedCount}건 · 실패 ${failedCount}건`;
