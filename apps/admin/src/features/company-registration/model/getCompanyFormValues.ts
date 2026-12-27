import type { DefaultValues } from 'react-hook-form';

import type { AdminCompanyDetailType } from '@/entities/company';

import type { CompanyRegistrationReqType } from './schema';

export const getCompanyFormValues = (
  company?: AdminCompanyDetailType,
): DefaultValues<CompanyRegistrationReqType> =>
  company
    ? {
        name: company.name,
        type: company.type,
        homepageUrl: company.homepageUrl ?? '',
        introduction: company.introduction ?? '',
        mouStart: company.mouStart ?? '',
        mouEnd: company.mouEnd ?? '',
        logo: null,
      }
    : {
        name: '',
        homepageUrl: '',
        introduction: '',
        mouStart: '',
        mouEnd: '',
        logo: null,
      };
