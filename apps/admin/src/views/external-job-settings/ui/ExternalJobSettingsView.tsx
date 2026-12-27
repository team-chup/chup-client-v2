'use client';

import Link from 'next/link';

import { Button, Card, CardContent } from '@chup/ui';
import { ArrowLeft, CircleAlert, Loader2 } from 'lucide-react';

import { useGetExternalJobCollectionSettings } from '@/entities/external-job';
import { ExternalJobCollectionSettingsForm } from '@/features/external-job-collection-settings';

import CollectionHistoryTable from './CollectionHistoryTable';

const EXTERNAL_JOBS_PATH = '/external-jobs';

const ExternalJobSettingsView = () => {
  const { data: settings, isError, isFetchedAfterMount } = useGetExternalJobCollectionSettings();

  const renderSettings = () => {
    // 폼은 마운트 시점 값으로 초기화돼 이후 갱신을 받지 않으므로 캐시가 아닌 이번 조회 결과로만 연다
    if (!isFetchedAfterMount) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <Loader2 className="size-4 animate-spin" />
          수집 설정을 불러오는 중이에요.
        </p>
      );
    }
    if (isError || !settings) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <CircleAlert className="size-4" />
          수집 설정을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
        </p>
      );
    }
    return <ExternalJobCollectionSettingsForm settings={settings} />;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit"
          nativeButton={false}
          render={<Link href={EXTERNAL_JOBS_PATH} />}
        >
          <ArrowLeft />
          외부 공고 목록
        </Button>
        <div>
          <p className="text-primary text-sm font-semibold">외부 공고 관리</p>
          <h1 className="mt-1 text-3xl font-bold">수집 설정</h1>
          <p className="text-muted-foreground mt-2">
            플랫폼별 수집 여부와 수집 조건, 주기를 정할 수 있어요. 저장한 설정은 다음 수집부터
            적용돼요.
          </p>
        </div>
      </div>
      {renderSettings()}
      <section className="flex flex-col gap-3" aria-labelledby="collection-history-title">
        <h2 id="collection-history-title" className="text-lg font-semibold">
          수집 이력
        </h2>
        <Card className="p-0">
          <CardContent className="p-0">
            <CollectionHistoryTable />
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default ExternalJobSettingsView;
