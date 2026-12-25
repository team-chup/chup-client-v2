export const adminExternalJobQueryKeys = {
  all: () => ['admin-external-jobs'] as const,
  getExternalJobs: () => ['admin-external-jobs', 'list'] as const,
} as const;
