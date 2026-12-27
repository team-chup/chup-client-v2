'use client';

import { Button } from '@chup/ui';
import { Loader2, RefreshCw } from 'lucide-react';

import { usePostExternalJobCollection } from '../model/usePostExternalJobCollection';

const ExternalJobCollectButton = () => {
  const { mutate: collect, isPending } = usePostExternalJobCollection();

  return (
    <Button disabled={isPending} onClick={() => collect()}>
      {isPending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
      {isPending ? '수집 요청 중' : '지금 수집'}
    </Button>
  );
};

export default ExternalJobCollectButton;
