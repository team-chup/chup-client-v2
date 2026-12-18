'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Button, Card, CardContent, cn, Input } from '@chup/ui';
import { CircleAlert, Inbox, Loader2, Plus, Search } from 'lucide-react';

import {
  formatProgramSchedule,
  PROGRAM_STATUS_META,
  PROGRAM_STATUSES,
  ProgramCategoryBadge,
  ProgramStatusBadge,
  type ProgramStatusType,
  useGetAdminPrograms,
} from '@/entities/program';
import { ProgramActionsButton } from '@/features/program-actions';

import { filterPrograms } from '../model/filters';

const TABLE_COLUMN_COUNT = 6;

const ProgramsView = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [status, setStatus] = useState<ProgramStatusType | undefined>(undefined);
  const { data: programs, isError, isPending } = useGetAdminPrograms();
  // 상태 칩의 개수는 검색어만 반영해 다른 상태를 골랐을 때의 결과를 미리 보여준다
  const searchedPrograms = filterPrograms(programs ?? [], { keyword });
  const filteredPrograms = filterPrograms(searchedPrograms, { keyword: '', status });

  const countByStatus = (programStatus?: ProgramStatusType) =>
    programStatus
      ? searchedPrograms.filter((program) => program.status === programStatus).length
      : searchedPrograms.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary text-sm font-semibold">취업 프로그램 관리</p>
          <h1 className="mt-1 text-3xl font-bold">교내 취업 프로그램을 관리하세요</h1>
          <p className="text-muted-foreground mt-2">
            프로그램 일정과 모집 상태, 신청 인원을 한눈에 확인할 수 있어요.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/programs/new" />}>
          <Plus />새 프로그램 등록
        </Button>
      </div>
      <Card className="p-0">
        <CardContent className="p-0">
          <div className="flex items-center gap-3 border-b p-4">
            <Search className="text-muted-foreground size-4" />
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
              placeholder="프로그램 제목으로 검색"
              aria-label="프로그램 제목 검색"
            />
          </div>
          <div className="flex flex-wrap gap-2 border-b p-4" aria-label="프로그램 상태 필터">
            {[undefined, ...PROGRAM_STATUSES].map((programStatus) => (
              <Button
                key={programStatus ?? 'ALL'}
                size="sm"
                variant={status === programStatus ? 'default' : 'outline'}
                aria-pressed={status === programStatus}
                onClick={() => setStatus(programStatus)}
              >
                {programStatus ? PROGRAM_STATUS_META[programStatus].label : '전체'}
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    status === programStatus
                      ? 'text-primary-foreground/80'
                      : 'text-muted-foreground',
                  )}
                >
                  {countByStatus(programStatus)}
                </span>
              </Button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-200 text-sm">
              <thead className="bg-secondary/60 text-muted-foreground text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">제목</th>
                  <th className="px-5 py-3 font-medium">유형</th>
                  <th className="px-5 py-3 font-medium">일시</th>
                  <th className="px-5 py-3 font-medium">상태</th>
                  <th className="px-5 py-3 font-medium">확정 / 정원</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">관리</span>
                  </th>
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
                      프로그램 목록을 불러오는 중이에요.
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
                      프로그램 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
                    </td>
                  </tr>
                )}
                {!isPending && !isError && filteredPrograms.length === 0 && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Inbox className="mr-2 inline size-4" />
                      {keyword.trim() || status
                        ? '조건에 맞는 프로그램이 없어요.'
                        : '등록된 프로그램이 없어요.'}
                    </td>
                  </tr>
                )}
                {filteredPrograms.map((program) => (
                  <tr key={program.id} className="border-t">
                    <td className="px-5 py-4 font-semibold">{program.title}</td>
                    <td className="px-5 py-4">
                      <ProgramCategoryBadge type={program.type} />
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap tabular-nums">
                      {formatProgramSchedule(program.startAt)}
                    </td>
                    <td className="px-5 py-4">
                      <ProgramStatusBadge status={program.status} />
                    </td>
                    {/* 정원과 비교하는 값은 확정 인원이다. 검토 후 선발은 신청이 정원보다 많을 수 있어 전체 신청 수는 따로 보여준다 */}
                    <td className="px-5 py-4 whitespace-nowrap tabular-nums">
                      <span
                        className={cn(
                          program.enrolledCount >= program.capacity && 'text-destructive',
                        )}
                      >
                        {program.enrolledCount} / {program.capacity}명
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        신청 {program.applicantCount}명
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <ProgramActionsButton program={program} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgramsView;
