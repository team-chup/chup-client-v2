import Link from 'next/link';

import { Button } from '@chup/ui';
import { Building2, Globe } from 'lucide-react';

import type { JobCompanyInfoType } from '@/entities/job';

interface CompanyInfoSectionProps {
  company: JobCompanyInfoType;
}

const CompanyInfoSection = ({ company }: CompanyInfoSectionProps) => {
  return (
    <section className="mt-8">
      <h3 className="font-bold">기업 정보</h3>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed whitespace-pre-line">
        {company.introduction || '등록된 기업 소개가 없어요.'}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {company.homepageUrl && (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<a href={company.homepageUrl} target="_blank" rel="noopener noreferrer" />}
          >
            <Globe />
            홈페이지
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={`/companies/${company.id}`} />}
        >
          <Building2 />
          기업 상세 보기
        </Button>
      </div>
    </section>
  );
};

export default CompanyInfoSection;
