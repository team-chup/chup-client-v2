'use client';

import { cn } from '@chup/ui';
import { CircleAlert, Inbox, Loader2 } from 'lucide-react';

import { formatExternalJobDateTime, useGetExternalJobCollections } from '@/entities/external-job';

const TABLE_COLUMN_COUNT = 4;

const CollectionHistoryTable = () => {
  const { data: collections = [], isError, isPending } = useGetExternalJobCollections();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-120 text-sm">
        <thead className="bg-secondary/60 text-muted-foreground text-left">
          <tr>
            <th className="px-5 py-3 font-medium">수집 일시</th>
            <th className="px-5 py-3 text-right font-medium">신규</th>
            <th className="px-5 py-3 text-right font-medium">갱신</th>
            <th className="px-5 py-3 text-right font-medium">실패</th>
          </tr>
        </thead>
        <tbody>
          {isPending && (
            <tr>
              <td
                colSpan={TABLE_COLUMN_COUNT}
                className="text-muted-foreground px-5 py-10 text-center"
              >
                <Loader2 className="mr-2 inline size-4 animate-spin" />
                수집 이력을 불러오는 중이에요.
              </td>
            </tr>
          )}
          {isError && (
            <tr>
              <td
                colSpan={TABLE_COLUMN_COUNT}
                className="text-muted-foreground px-5 py-10 text-center"
              >
                <CircleAlert className="mr-2 inline size-4" />
                수집 이력을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
              </td>
            </tr>
          )}
          {!isPending && !isError && collections.length === 0 && (
            <tr>
              <td
                colSpan={TABLE_COLUMN_COUNT}
                className="text-muted-foreground px-5 py-10 text-center"
              >
                <Inbox className="mr-2 inline size-4" />
                아직 수집 이력이 없어요.
              </td>
            </tr>
          )}
          {collections.map((collection) => (
            <tr key={collection.id} className="border-t tabular-nums">
              <td className="px-5 py-3">{formatExternalJobDateTime(collection.collectedAt)}</td>
              <td className="px-5 py-3 text-right">{collection.newCount}건</td>
              <td className="px-5 py-3 text-right">{collection.updatedCount}건</td>
              <td
                className={cn(
                  'px-5 py-3 text-right',
                  collection.failedCount > 0 && 'text-destructive font-semibold',
                )}
              >
                {collection.failedCount}건
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CollectionHistoryTable;
