import { Suspense } from 'react';

import { ApplicationsView } from '@/views/applications';

const ApplicationsPage = () => (
  <Suspense>
    <ApplicationsView />
  </Suspense>
);

export default ApplicationsPage;
