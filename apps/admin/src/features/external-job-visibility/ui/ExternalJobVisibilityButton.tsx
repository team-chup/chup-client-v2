'use client';

import { Button } from '@chup/ui';
import { Eye, EyeOff } from 'lucide-react';

import type { AdminExternalJobType } from '@/entities/external-job';

import { usePatchExternalJobVisibility } from '../model/usePatchExternalJobVisibility';

interface ExternalJobVisibilityButtonProps {
  job: AdminExternalJobType;
}

const ExternalJobVisibilityButton = ({ job }: ExternalJobVisibilityButtonProps) => {
  const { mutate: patchVisibility, isPending } = usePatchExternalJobVisibility();

  return (
    <Button
      variant={job.isVisible ? 'outline' : 'secondary'}
      size="sm"
      disabled={isPending}
      aria-pressed={job.isVisible}
      aria-label={`${job.title} ${job.isVisible ? '숨기기' : '노출하기'}`}
      onClick={() => patchVisibility({ externalJobId: job.id, isVisible: !job.isVisible })}
    >
      {job.isVisible ? <Eye /> : <EyeOff />}
      {job.isVisible ? '노출 중' : '숨김'}
    </Button>
  );
};

export default ExternalJobVisibilityButton;
