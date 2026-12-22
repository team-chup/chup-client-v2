'use client';

import { useState } from 'react';

import { Badge, Button, Separator } from '@chup/ui';
import { CircleAlert, Download, FileText, Loader2, X } from 'lucide-react';

import { CompanyCategoryBadge } from '@/entities/company';
import {
  employmentTypeMeta,
  externalPlatformMeta,
  jobPostingSourceMeta,
  jobUrl,
  useGetJob,
} from '@/entities/job';
import { ApplyButton } from '@/features/job-apply';

import CompanyInfoSection from './CompanyInfoSection';
import ExternalJobActions from './ExternalJobActions';

interface JobDetailProps {
  jobId: number;
  onClose: () => void;
}

const JobDetail = ({ jobId, onClose }: JobDetailProps) => {
  const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
  const { data: job, isError, isPending } = useGetJob(jobId);
  const positionId = selectedPositionId ?? job?.positions[0]?.id;
  const position = job?.positions.find((jobPosition) => jobPosition.id === positionId);
  const isExternal = job?.source === 'EXTERNAL';
  // 서버가 아직 내려주지 않거나 계약에 없는 값이면 undefined라 배지를 숨긴다
  const sourceMeta = job && jobPostingSourceMeta[job.source];

  return (
    <div className="bg-foreground/20 fixed inset-0 z-50 flex justify-end" onMouseDown={onClose}>
      <div
        className="bg-sidebar h-full w-full max-w-xl overflow-y-auto p-6 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          {job ? (
            <div className="flex flex-wrap items-center gap-2">
              <CompanyCategoryBadge type={job.companyType} />
              {sourceMeta && <Badge variant="outline">{sourceMeta.label}</Badge>}
            </div>
          ) : (
            <Badge className="bg-primary/10 text-primary hover:bg-primary/10">채용 공고</Badge>
          )}
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="상세 닫기">
            <X />
          </Button>
        </div>
        {isPending && (
          <div className="text-muted-foreground flex flex-col items-center gap-2 py-20 text-sm">
            <Loader2 className="size-5 animate-spin" />
            공고 상세를 불러오는 중이에요.
          </div>
        )}
        {isError && (
          <div className="text-muted-foreground flex flex-col items-center gap-2 py-20 text-sm">
            <CircleAlert className="size-5" />
            공고 상세를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
          </div>
        )}
        {job && (
          <>
            <div className="mt-8">
              <p className="text-muted-foreground text-sm">{job.companyName}</p>
              <h2 className="mt-1 text-2xl font-bold text-balance">채용 공고</h2>
            </div>
            <Separator className="my-7" />
            <div className="grid grid-cols-2 gap-5">
              <div>
                <p className="text-muted-foreground text-sm">고용 형태</p>
                <p className="mt-1 font-semibold">{employmentTypeMeta[job.employmentType].label}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">모집 기간</p>
                <p className="mt-1 font-semibold">
                  {job.recruitStart} ~ {job.recruitEnd}
                </p>
              </div>
              {isExternal && (
                <>
                  <div>
                    <p className="text-muted-foreground text-sm">출처</p>
                    <p className="mt-1 font-semibold">
                      {(job.sourcePlatform && externalPlatformMeta[job.sourcePlatform]?.label) ??
                        '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">수집일</p>
                    <p className="mt-1 font-semibold">{job.collectedAt ?? '-'}</p>
                  </div>
                </>
              )}
            </div>
            <section className="mt-8">
              <h3 className="font-bold">공고 내용</h3>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                {job.description}
              </p>
            </section>
            {job.company && <CompanyInfoSection company={job.company} />}
            <section className="mt-8">
              <h3 className="font-bold">모집 포지션</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {/* 외부 공고는 포지션을 골라 지원하지 않으므로 목록만 보여준다 */}
                {job.positions.map((jobPosition) =>
                  isExternal ? (
                    <Badge key={jobPosition.id} variant="secondary">
                      {jobPosition.name}
                    </Badge>
                  ) : (
                    <Button
                      key={jobPosition.id}
                      size="sm"
                      variant={positionId === jobPosition.id ? 'default' : 'outline'}
                      onClick={() => setSelectedPositionId(jobPosition.id)}
                    >
                      {jobPosition.name}
                    </Button>
                  ),
                )}
              </div>
            </section>
            {job.attachments.length > 0 && (
              <section className="mt-8">
                <h3 className="font-bold">첨부파일</h3>
                <div className="mt-3 space-y-2">
                  {job.attachments.map((attachment) => (
                    <Button
                      key={attachment.id}
                      variant="outline"
                      className="h-auto w-full justify-between p-4 text-left"
                      nativeButton={false}
                      render={<a href={jobUrl.getAttachment(job.id, attachment.id)} download />}
                    >
                      <span className="flex items-center gap-3">
                        <FileText className="text-primary size-5" />
                        <strong className="text-sm">{attachment.fileName}</strong>
                      </span>
                      <Download className="size-4" />
                    </Button>
                  ))}
                </div>
              </section>
            )}
            {isExternal ? (
              <ExternalJobActions job={job} />
            ) : (
              position && <ApplyButton jobId={job.id} position={position} onComplete={onClose} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobDetail;
