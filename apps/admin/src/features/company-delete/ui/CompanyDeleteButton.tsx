'use client';

import { useState } from 'react';

import { Button, Dialog, DialogContent, DialogTitle } from '@chup/ui';
import { Trash2 } from 'lucide-react';

import type { AdminCompanyType } from '@/entities/company';

import { useDeleteCompany } from '../model/useDeleteCompany';

interface CompanyDeleteButtonProps {
  company: AdminCompanyType;
}

const CompanyDeleteButton = ({ company }: CompanyDeleteButtonProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const { mutate: deleteCompany, isPending } = useDeleteCompany();
  const hasJobPostings = company.jobPostingCount > 0;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${company.name} 삭제`}
        onClick={() => setIsDialogOpen(true)}
      >
        <Trash2 />
      </Button>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card top-1/2 left-1/2 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6 shadow-xl">
          {hasJobPostings ? (
            <>
              <DialogTitle>기업을 삭제할 수 없어요</DialogTitle>
              <p className="text-muted-foreground mt-2 text-sm">
                {company.name}에 연결된 공고가 {company.jobPostingCount}개 있어요. 연결된 공고를
                먼저 정리한 뒤 삭제해주세요.
              </p>
              <div className="mt-6 flex justify-end">
                <Button onClick={() => setIsDialogOpen(false)}>확인</Button>
              </div>
            </>
          ) : (
            <>
              <DialogTitle>{company.name}을(를) 삭제할까요?</DialogTitle>
              <p className="text-muted-foreground mt-2 text-sm">삭제한 기업은 복구할 수 없어요.</p>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  취소
                </Button>
                <Button
                  variant="destructive"
                  disabled={isPending}
                  onClick={() =>
                    deleteCompany(company.id, { onSuccess: () => setIsDialogOpen(false) })
                  }
                >
                  삭제
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CompanyDeleteButton;
