'use client';

import { useState } from 'react';

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Dialog,
  DialogContent,
  DialogTitle,
} from '@chup/ui';
import { Link2 } from 'lucide-react';

import { type AdminCompanyType, useGetAdminCompanies } from '@/entities/company';
import type { AdminExternalJobType } from '@/entities/external-job';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

import { usePatchExternalJobCompany } from '../model/usePatchExternalJobCompany';

interface ExternalJobCompanyMatchButtonProps {
  job: AdminExternalJobType;
}

const ExternalJobCompanyMatchButton = ({ job }: ExternalJobCompanyMatchButtonProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(
    job.company?.id ?? null,
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { data: companies = [], isPending: isCompaniesPending } = useGetAdminCompanies();
  const { mutate: patchCompany, isPending } = usePatchExternalJobCompany();
  const selectedCompany = companies.find(({ id }) => id === selectedCompanyId) ?? null;

  const handleOpenChange = (isOpen: boolean) => {
    setIsDialogOpen(isOpen);
    if (!isOpen) return;
    setSelectedCompanyId(job.company?.id ?? null);
    setErrorMessage('');
  };

  const saveCompany = (companyId: number | null) =>
    patchCompany(
      { externalJobId: job.id, companyId },
      {
        onSuccess: () => setIsDialogOpen(false),
        onError: (error) =>
          setErrorMessage(
            getServerValidationError(error).message ?? '기업 매칭을 저장하지 못했습니다.',
          ),
      },
    );

  const handleSubmit = () => {
    if (!selectedCompanyId) {
      setErrorMessage('매칭할 기업을 선택해주세요.');
      return;
    }
    saveCompany(selectedCompanyId);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${job.title} 기업 매칭 수정`}
        onClick={() => handleOpenChange(true)}
      >
        <Link2 />
      </Button>
      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="bg-card top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border p-6 shadow-xl">
          <DialogTitle className="text-lg font-semibold">기업 매칭 수정</DialogTitle>
          <dl className="bg-secondary/60 mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg p-3 text-sm">
            <dt className="text-muted-foreground">공고</dt>
            <dd className="truncate font-medium">{job.title}</dd>
            <dt className="text-muted-foreground">원문 회사명</dt>
            <dd className="truncate font-medium">{job.companyName}</dd>
          </dl>
          <div className="mt-4">
            <Combobox
              items={companies}
              value={selectedCompany}
              onValueChange={(company: AdminCompanyType | null) => {
                setSelectedCompanyId(company?.id ?? null);
                setErrorMessage('');
              }}
              itemToStringLabel={(company: AdminCompanyType) => company.name}
              isItemEqualToValue={(a: AdminCompanyType, b: AdminCompanyType) => a.id === b.id}
            >
              <ComboboxInput
                className="w-full"
                placeholder="기업명으로 검색"
                aria-label="매칭할 기업 검색"
                aria-invalid={!!errorMessage}
              />
              <ComboboxContent>
                <ComboboxEmpty>
                  {isCompaniesPending ? '기업 목록을 불러오는 중이에요' : '검색 결과가 없습니다'}
                </ComboboxEmpty>
                <ComboboxList>
                  {(company: AdminCompanyType) => (
                    <ComboboxItem key={company.id} value={company}>
                      {company.name}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {errorMessage ? (
              <p className="text-destructive mt-1 text-sm">{errorMessage}</p>
            ) : (
              <p className="text-muted-foreground mt-1 text-sm">
                목록에 없는 기업은 기업 관리에서 먼저 등록해주세요.
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap justify-between gap-2">
            {job.company ? (
              <Button variant="ghost" disabled={isPending} onClick={() => saveCompany(null)}>
                매칭 해제
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleOpenChange(false)}>
                취소
              </Button>
              <Button disabled={isPending} onClick={handleSubmit}>
                저장
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ExternalJobCompanyMatchButton;
