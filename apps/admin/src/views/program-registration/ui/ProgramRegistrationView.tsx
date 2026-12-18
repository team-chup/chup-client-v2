'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@chup/ui';
import { ArrowLeft, CircleAlert, Loader2 } from 'lucide-react';

import { useGetAdminProgram } from '@/entities/program';
import { ProgramRegistrationForm } from '@/features/program-registration';

const PROGRAMS_PATH = '/programs';

interface ProgramRegistrationViewProps {
  // 수정할 프로그램 id. 없으면 새 프로그램 등록
  programId?: number;
}

const ProgramRegistrationView = ({ programId }: ProgramRegistrationViewProps) => {
  const router = useRouter();
  const isEditMode = programId !== undefined;
  // 목록 응답에는 소개·신청 기간 등이 없어 수정 시 상세를 조회해 초기값으로 채운다
  const { data: program, isError, isFetchedAfterMount } = useGetAdminProgram(programId ?? 0);

  const handleClose = () => router.push(PROGRAMS_PATH);

  const renderContent = () => {
    if (!isEditMode) return <ProgramRegistrationForm onClose={handleClose} />;
    // 폼은 마운트 시점 값으로 초기화돼 이후 갱신을 받지 않으므로 캐시가 아닌 이번 조회 결과로만 연다
    if (!isFetchedAfterMount) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <Loader2 className="size-4 animate-spin" />
          프로그램 정보를 불러오는 중이에요.
        </p>
      );
    }
    if (isError || !program) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <CircleAlert className="size-4" />
          프로그램 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
        </p>
      );
    }
    return <ProgramRegistrationForm key={program.id} program={program} onClose={handleClose} />;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit"
          nativeButton={false}
          render={<Link href={PROGRAMS_PATH} />}
        >
          <ArrowLeft />
          프로그램 목록
        </Button>
        <div>
          <p className="text-primary text-sm font-semibold">취업 프로그램 관리</p>
          <h1 className="mt-1 text-3xl font-bold">
            {isEditMode ? '프로그램 수정' : '새 프로그램 등록'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isEditMode
              ? '수정한 내용은 학생 앱에 바로 반영돼요.'
              : '등록하면 학생 앱에 바로 노출되고 Discord 채용 알림 채널로 바로가기 링크가 전송돼요.'}
          </p>
        </div>
      </div>
      {renderContent()}
    </div>
  );
};

export default ProgramRegistrationView;
