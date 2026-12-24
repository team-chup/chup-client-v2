'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@chup/ui';
import { ArrowLeft, CircleAlert, Loader2 } from 'lucide-react';

import { useGetAdminCompany } from '@/entities/company';
import { CompanyRegistrationForm } from '@/features/company-registration';

const COMPANIES_PATH = '/companies';

interface CompanyRegistrationViewProps {
  // 수정할 기업 id. 없으면 새 기업 등록
  companyId?: number;
}

const CompanyRegistrationView = ({ companyId }: CompanyRegistrationViewProps) => {
  const router = useRouter();
  const isEditMode = companyId !== undefined;
  // 목록 응답에는 소개·홈페이지·협약 기간이 없어 수정 시 상세를 조회해 초기값으로 채운다
  const { data: company, isError, isFetchedAfterMount } = useGetAdminCompany(companyId ?? 0);

  const handleClose = () => router.push(COMPANIES_PATH);

  const handleCreatedWithoutLogo = (createdCompanyId: number) =>
    router.replace(`${COMPANIES_PATH}/${createdCompanyId}/edit`);

  const renderContent = () => {
    if (!isEditMode) {
      return (
        <CompanyRegistrationForm
          onClose={handleClose}
          onCreatedWithoutLogo={handleCreatedWithoutLogo}
        />
      );
    }
    // 폼은 마운트 시점 값으로 초기화돼 이후 갱신을 받지 않으므로 캐시가 아닌 이번 조회 결과로만 연다
    if (!isFetchedAfterMount) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <Loader2 className="size-4 animate-spin" />
          기업 정보를 불러오는 중이에요.
        </p>
      );
    }
    if (isError || !company) {
      return (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <CircleAlert className="size-4" />
          기업 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
        </p>
      );
    }
    return (
      <CompanyRegistrationForm
        key={company.id}
        company={company}
        onClose={handleClose}
        onCreatedWithoutLogo={handleCreatedWithoutLogo}
      />
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit"
          nativeButton={false}
          render={<Link href={COMPANIES_PATH} />}
        >
          <ArrowLeft />
          기업 목록
        </Button>
        <div>
          <p className="text-primary text-sm font-semibold">기업 관리</p>
          <h1 className="mt-1 text-3xl font-bold">
            {isEditMode ? '기업 정보 수정' : '새 기업 등록'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isEditMode
              ? '기업명과 유형을 바꾸면 이 기업에 연결된 공고에도 함께 반영돼요.'
              : '같은 기업명으로 올라온 공고는 등록한 기업에 자동으로 연결돼요.'}
          </p>
        </div>
      </div>
      {renderContent()}
    </div>
  );
};

export default CompanyRegistrationView;
