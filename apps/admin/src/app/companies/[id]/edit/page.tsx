import { notFound } from 'next/navigation';

import { CompanyRegistrationView } from '@/views/company-registration';

const CompanyEditPage = async ({ params }: PageProps<'/companies/[id]/edit'>) => {
  const { id } = await params;
  const companyId = Number(id);

  if (!Number.isInteger(companyId) || companyId <= 0) notFound();

  return <CompanyRegistrationView companyId={companyId} />;
};

export default CompanyEditPage;
