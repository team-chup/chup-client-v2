// 백엔드 외부 공고 관리 API가 아직 없어 가정한 계약이다. 확정되면 경로를 맞춘다
export const adminExternalJobUrl = {
  getExternalJobs: () => '/api/admin/external-jobs',
  patchExternalJobVisibility: (externalJobId: number) =>
    `/api/admin/external-jobs/${externalJobId}/visibility`,
  patchExternalJobCompany: (externalJobId: number) =>
    `/api/admin/external-jobs/${externalJobId}/company`,
  postExternalJobCollection: () => '/api/admin/external-jobs/collections',
  getExternalJobCollections: () => '/api/admin/external-jobs/collections',
  getExternalJobCollectionSettings: () => '/api/admin/external-jobs/collection-settings',
  putExternalJobCollectionSettings: () => '/api/admin/external-jobs/collection-settings',
} as const;
