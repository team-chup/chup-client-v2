import { Button } from '@chup/ui';
import { Globe } from 'lucide-react';

import type { JobCompanyInfoType } from '@/entities/job';

interface CompanyInfoSectionProps {
  company: JobCompanyInfoType;
}

// 기업 상세 페이지(/companies/:id)가 아직 없어 이동 버튼은 #112에서 페이지와 함께 추가한다
const CompanyInfoSection = ({ company }: CompanyInfoSectionProps) => {
  return (
    <section className="mt-8">
      <h3 className="font-bold">기업 정보</h3>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed whitespace-pre-line">
        {company.introduction || '등록된 기업 소개가 없어요.'}
      </p>
      {company.homepageUrl && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          nativeButton={false}
          render={<a href={company.homepageUrl} target="_blank" rel="noopener noreferrer" />}
        >
          <Globe />
          홈페이지
        </Button>
      )}
    </section>
  );
};

export default CompanyInfoSection;
