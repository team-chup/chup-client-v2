'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Badge, Button, Card, CardContent, cn, Input, StatCard } from '@chup/ui';
import {
  ArrowLeft,
  CalendarCheck,
  CircleAlert,
  ClipboardCheck,
  Download,
  Inbox,
  Loader2,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react';

import {
  formatProgramSchedule,
  PROGRAM_SELECTION_META,
  ProgramStatusBadge,
  useGetAdminProgram,
} from '@/entities/program';
import {
  formatDateTime,
  getApplicantState,
  PROGRAM_APPLICANT_STATE_META,
  PROGRAM_APPLICANT_STATES,
  ProgramApplicantStateBadge,
  type ProgramApplicantStateType,
  programApplicantUrl,
  summarizeApplicants,
  useGetProgramApplicants,
} from '@/entities/program-applicant';
import { ProgramApplicantAddButton } from '@/features/program-applicant-registration';
import { ProgramApplicantActions } from '@/features/program-applicant-status';

import { filterApplicants } from '../model/filters';
import StudentHistoryDialog, { type HistoryStudentType } from './StudentHistoryDialog';

const TABLE_COLUMN_COUNT = 7;

interface ProgramApplicantsViewProps {
  programId: number;
}

const ProgramApplicantsView = ({ programId }: ProgramApplicantsViewProps) => {
  const [keyword, setKeyword] = useState<string>('');
  const [state, setState] = useState<ProgramApplicantStateType | undefined>(undefined);
  const [historyStudent, setHistoryStudent] = useState<HistoryStudentType>();
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const { data: program, isError: isProgramError } = useGetAdminProgram(programId);
  const { data: applicants, isError, isPending } = useGetProgramApplicants(programId);
  const summary = summarizeApplicants(applicants ?? []);
  const applicantsWithState = (applicants ?? []).map((applicant) => ({
    ...applicant,
    state: getApplicantState(applicant),
  }));
  // 상태 칩의 개수는 검색어만 반영해 다른 상태를 골랐을 때의 결과를 미리 보여준다
  const searchedApplicants = filterApplicants(applicantsWithState, { keyword });
  const filteredApplicants = filterApplicants(searchedApplicants, { keyword: '', state });
  // 신청을 취소하면 신청 내역이 지워지고, 미선발된 학생도 다시 추가할 수 없어 목록의 모든 학생을 막는다
  const appliedUserIds = (applicants ?? []).map(({ userId }) => userId);

  const countByState = (applicantState?: ProgramApplicantStateType) =>
    applicantState
      ? searchedApplicants.filter((applicant) => applicant.state === applicantState).length
      : searchedApplicants.length;

  const handleHistoryOpen = (student: HistoryStudentType) => {
    setHistoryStudent(student);
    setIsHistoryOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit"
          nativeButton={false}
          render={<Link href="/programs" />}
        >
          <ArrowLeft />
          프로그램 목록
        </Button>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-primary text-sm font-semibold">신청자 관리</p>
            <h1 className="mt-1 truncate text-3xl font-bold">
              {program ? program.title : '프로그램 신청자'}
            </h1>
            {program && (
              <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-2 text-sm">
                <ProgramStatusBadge status={program.status} />
                <Badge variant="outline">
                  {PROGRAM_SELECTION_META[program.selectionType].label}
                </Badge>
                <span className="tabular-nums">{formatProgramSchedule(program.startAt)}</span>
                {program.location && <span>· {program.location}</span>}
              </div>
            )}
            {isProgramError && (
              <p className="text-muted-foreground mt-2 text-sm">
                프로그램 정보를 불러오지 못했어요. 선발 처리는 프로그램 정보를 불러온 뒤 할 수
                있어요.
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <ProgramApplicantAddButton programId={programId} appliedUserIds={appliedUserIds} />
            <Button
              nativeButton={false}
              render={<a href={programApplicantUrl.getApplicantsExcel(programId)} download />}
            >
              <Download />
              엑셀 다운로드
            </Button>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="확정 인원"
          value={
            program ? `${summary.confirmed} / ${program.capacity}명` : `${summary.confirmed}명`
          }
          note="출석·불참 처리된 인원 포함"
          icon={UserCheck}
        />
        <StatCard
          label="검토 대기"
          value={`${summary.pending}명`}
          note="선발·미선발 처리가 필요한 신청"
          icon={ClipboardCheck}
        />
        <StatCard
          label="미선발"
          value={`${summary.rejected}명`}
          note="미선발 처리된 신청"
          icon={UserX}
        />
        <StatCard
          label="출석률"
          value={summary.attendanceRate === null ? '-' : `${summary.attendanceRate}%`}
          note={`출석 ${summary.attended}명 · 불참 ${summary.absent}명`}
          icon={CalendarCheck}
        />
      </div>
      <Card className="p-0">
        <CardContent className="p-0">
          <div className="flex items-center gap-3 border-b p-4">
            <Search className="text-muted-foreground size-4" />
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
              placeholder="이름 또는 학번으로 검색"
              aria-label="신청자 검색"
            />
          </div>
          <div
            role="group"
            className="flex flex-wrap gap-2 border-b p-4"
            aria-label="신청 상태 필터"
          >
            {[undefined, ...PROGRAM_APPLICANT_STATES].map((applicantState) => (
              <Button
                key={applicantState ?? 'ALL'}
                size="sm"
                variant={state === applicantState ? 'default' : 'outline'}
                aria-pressed={state === applicantState}
                onClick={() => setState(applicantState)}
              >
                {applicantState ? PROGRAM_APPLICANT_STATE_META[applicantState].label : '전체'}
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    state === applicantState
                      ? 'text-primary-foreground/80'
                      : 'text-muted-foreground',
                  )}
                >
                  {countByState(applicantState)}
                </span>
              </Button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-220 text-sm">
              <thead className="bg-secondary/60 text-muted-foreground text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">이름</th>
                  <th className="px-5 py-3 font-medium">학번</th>
                  <th className="px-5 py-3 font-medium">이메일</th>
                  <th className="px-5 py-3 font-medium">전화번호</th>
                  <th className="px-5 py-3 font-medium">신청 일시</th>
                  <th className="px-5 py-3 font-medium">상태</th>
                  <th className="px-5 py-3 text-right font-medium">처리</th>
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
                      신청자 목록을 불러오는 중이에요.
                    </td>
                  </tr>
                )}
                {/* refetch만 실패하면 이전 목록이 남아 있어 오류 행 대신 목록을 유지한다 */}
                {isError && !applicants && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <CircleAlert className="mr-2 inline size-4" />
                      신청자 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
                    </td>
                  </tr>
                )}
                {applicants && filteredApplicants.length === 0 && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Inbox className="mr-2 inline size-4" />
                      {keyword.trim() || state
                        ? '조건에 맞는 신청자가 없어요.'
                        : '아직 신청한 학생이 없어요.'}
                    </td>
                  </tr>
                )}
                {filteredApplicants.map((applicant) => (
                  <tr key={applicant.id} className="border-t">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        className="hover:text-primary font-semibold underline-offset-4 hover:underline"
                        aria-label={`${applicant.name} 출석 이력 보기`}
                        onClick={() =>
                          handleHistoryOpen({
                            userId: applicant.userId,
                            name: applicant.name,
                            studentId: applicant.studentId,
                          })
                        }
                      >
                        {applicant.name}
                      </button>
                    </td>
                    <td className="px-5 py-3 tabular-nums">{applicant.studentId ?? '-'}</td>
                    <td className="px-5 py-3">{applicant.email}</td>
                    <td className="px-5 py-3 tabular-nums">{applicant.phoneNumber ?? '-'}</td>
                    <td className="px-5 py-3 whitespace-nowrap tabular-nums">
                      {formatDateTime(applicant.appliedAt)}
                    </td>
                    <td className="px-5 py-3">
                      <ProgramApplicantStateBadge state={applicant.state} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      {program ? (
                        <ProgramApplicantActions
                          programId={programId}
                          applicant={applicant}
                          program={program}
                        />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <StudentHistoryDialog
        student={historyStudent}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
    </div>
  );
};

export default ProgramApplicantsView;
