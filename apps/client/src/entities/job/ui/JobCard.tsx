import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@chup/ui';
import { CalendarDays, ExternalLink } from 'lucide-react';

import { CompanyCategoryBadge } from '@/entities/company/@x/job';

import {
  employmentTypeMeta,
  externalPlatformMeta,
  type JobPostingSummaryType,
} from '../model/types';

interface JobCardProps {
  job: JobPostingSummaryType;
  onOpen: (jobId: number) => void;
}

const JobCard = ({ job, onOpen }: JobCardProps) => {
  // 외부 공고만 출처 플랫폼을 보여준다. 계약에 없는 플랫폼이 와도 기타로 보여준다
  const platformLabel =
    job.source === 'EXTERNAL' && job.sourcePlatform
      ? (externalPlatformMeta[job.sourcePlatform] ?? externalPlatformMeta.ETC).label
      : null;

  return (
    <button
      type="button"
      className="group w-full text-left focus-visible:outline-none"
      onClick={() => onOpen(job.id)}
    >
      <Card className="border-border/80 group-hover:border-primary/30 group-focus-visible:border-primary group-focus-visible:ring-primary/30 h-full justify-between transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>모집중</Badge>
            <CompanyCategoryBadge type={job.companyType} />
            {platformLabel && (
              <Badge variant="outline">
                <ExternalLink />
                {platformLabel}
              </Badge>
            )}
          </div>
          <div className="pt-3">
            <CardTitle className="text-lg">{job.companyName}</CardTitle>
            {job.positions.length > 0 && (
              <CardDescription className="mt-1 line-clamp-2">
                {job.positions.map((position) => position.name).join(', ')}
              </CardDescription>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="text-muted-foreground flex items-center justify-between text-sm">
            <span>{employmentTypeMeta[job.employmentType].label}</span>
            <span className="flex items-center gap-1">
              <CalendarDays className="size-4" />
              {job.recruitEnd}
            </span>
          </div>
        </CardContent>
      </Card>
    </button>
  );
};

export default JobCard;
