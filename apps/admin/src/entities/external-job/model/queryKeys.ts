export const adminExternalJobQueryKeys = {
  all: () => ['admin-external-jobs'] as const,
  getExternalJobs: () => ['admin-external-jobs', 'list'] as const,
  // 수동 수집 후 all()로 함께 무효화되도록 같은 계층 아래 둔다
  getCollections: () => ['admin-external-jobs', 'collections'] as const,
  getCollectionSettings: () => ['admin-external-jobs', 'collection-settings'] as const,
} as const;
