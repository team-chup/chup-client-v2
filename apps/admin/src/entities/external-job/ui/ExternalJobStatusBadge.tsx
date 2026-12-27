import { Badge } from '@chup/ui';

import {
  type AdminExternalJobType,
  EXTERNAL_JOB_CLOSED_REASON_META,
  type ExternalJobClosedReasonType,
} from '../model/types';

interface ExternalJobStatusBadgeProps {
  job: Pick<AdminExternalJobType, 'status' | 'closedReason'>;
}

const getClosedLabel = (closedReason: ExternalJobClosedReasonType | null) => {
  const reasonLabel = closedReason
    ? (EXTERNAL_JOB_CLOSED_REASON_META[closedReason] as { label: string } | undefined)?.label
    : undefined;

  return reasonLabel ? `마감 · ${reasonLabel}` : '마감';
};

const ExternalJobStatusBadge = ({ job }: ExternalJobStatusBadgeProps) =>
  job.status === 'RECRUITING' ? (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">모집 중</Badge>
  ) : (
    <Badge variant="secondary">{getClosedLabel(job.closedReason)}</Badge>
  );

export default ExternalJobStatusBadge;
