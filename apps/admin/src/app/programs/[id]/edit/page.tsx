import { notFound } from 'next/navigation';

import { ProgramRegistrationView } from '@/views/program-registration';

const ProgramEditPage = async ({ params }: PageProps<'/programs/[id]/edit'>) => {
  const { id } = await params;
  const programId = Number(id);

  if (!Number.isInteger(programId) || programId <= 0) notFound();

  return <ProgramRegistrationView programId={programId} />;
};

export default ProgramEditPage;
