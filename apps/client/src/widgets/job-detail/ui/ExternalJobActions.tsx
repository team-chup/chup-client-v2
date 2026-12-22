import Link from 'next/link';

import { Button } from '@chup/ui';
import { ExternalLink, Plus } from 'lucide-react';

import { externalPlatformMeta, type JobPostingDetailType } from '@/entities/job';
import { getExternalApplicationRegistrationHref } from '@/features/external-application-registration';
import { GA_EVENT, trackEvent } from '@/shared/lib/analytics';

interface ExternalJobActionsProps {
  job: JobPostingDetailType;
}

// 외부 공고는 교내에서 지원할 수 없어 원문으로 보내고, 서류 합격 뒤 지원 현황에 직접 등록하게 한다
const ExternalJobActions = ({ job }: ExternalJobActionsProps) => {
  // '기타'나 계약에 없는 값은 실제 지원 경로 이름을 알 수 없으므로 안내·자동 입력에 쓰지 않는다
  const platformLabel =
    job.sourcePlatform && job.sourcePlatform !== 'ETC'
      ? (externalPlatformMeta[job.sourcePlatform]?.label ?? '')
      : '';
  const registrationHref = getExternalApplicationRegistrationHref({
    companyName: job.companyName,
    sourcePlatform: platformLabel,
  });

  return (
    <div className="mt-8 flex flex-col gap-3">
      {job.externalUrl && (
        <Button
          className="w-full"
          size="lg"
          nativeButton={false}
          render={<a href={job.externalUrl} target="_blank" rel="noopener noreferrer" />}
          onClick={() =>
            trackEvent(GA_EVENT.openExternalJob, {
              job_id: job.id,
              source_platform: job.sourcePlatform ?? undefined,
            })
          }
        >
          원문 보기
          <ExternalLink data-icon="inline-end" />
        </Button>
      )}
      <div className="bg-muted/50 flex flex-col gap-3 rounded-xl border p-4">
        <p className="text-muted-foreground text-sm leading-relaxed">
          외부 공고는 {platformLabel || '외부 사이트'}에서 지원해요. 서류에 합격했다면 지원 현황에
          등록해 면접 일정을 함께 관리하세요.
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href={registrationHref} />}>
          <Plus />
          외부 지원 내역 등록
        </Button>
      </div>
    </div>
  );
};

export default ExternalJobActions;
