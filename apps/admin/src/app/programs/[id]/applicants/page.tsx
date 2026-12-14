import { notFound } from 'next/navigation';

import { ProgramApplicantsView } from '@/views/program-applicants';

const ProgramApplicantsPage = async ({ params }: PageProps<'/programs/[id]/applicants'>) => {
  const { id } = await params;
  const programId = Number(id);

  if (!Number.isInteger(programId) || programId <= 0) notFound();

  return <ProgramApplicantsView programId={programId} />;
};

export default ProgramApplicantsPage;
