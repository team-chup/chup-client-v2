import { z } from 'zod';

import type { CompanyCategoryType } from '@/entities/company';

// 서버(CompanyInputValidator·ModifyCompanyLogoService)의 입력 제한과 같다
export const COMPANY_NAME_MAX_LENGTH = 100;
export const COMPANY_INTRODUCTION_MAX_LENGTH = 2000;
export const COMPANY_HOMEPAGE_MAX_LENGTH = 500;
export const COMPANY_LOGO_MAX_SIZE = 5 * 1024 * 1024;
// 서버는 파일 시그니처로 형식을 판별하고, 스크립트를 담을 수 있는 SVG는 받지 않는다
export const COMPANY_LOGO_ACCEPT = 'image/png,image/jpeg,image/webp';

const COMPANY_LOGO_TYPES = COMPANY_LOGO_ACCEPT.split(',');

interface CompanyRegistrationSchemaOptionsType {
  // 이미 등록된 다른 기업명. 서버도 409로 거절하지만 저장 전에 알려준다
  existingNames?: string[];
}

const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);

    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

// accept는 선택 창의 힌트일 뿐이라 형식·크기를 업로드 전에 직접 검사한다
export const validateCompanyLogo = (file: File) => {
  if (!COMPANY_LOGO_TYPES.includes(file.type)) {
    return '로고는 PNG, JPG, WebP 이미지만 등록할 수 있습니다.';
  }
  if (file.size > COMPANY_LOGO_MAX_SIZE) return '로고는 5MB 이하로 등록해주세요.';

  return undefined;
};

// date 입력 값(YYYY-MM-DD)은 형식이 같아 문자열 비교로 순서를 판단할 수 있다
export const createCompanyRegistrationSchema = ({
  existingNames = [],
}: CompanyRegistrationSchemaOptionsType = {}) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, '기업명을 입력해주세요.')
        .max(COMPANY_NAME_MAX_LENGTH, `기업명은 ${COMPANY_NAME_MAX_LENGTH}자 이하로 입력해주세요.`)
        .refine((name) => !existingNames.includes(name), '이미 등록된 기업명입니다.'),
      type: z.custom<CompanyCategoryType>(
        (value) => typeof value === 'string' && value.length > 0,
        '기업 유형을 선택해주세요.',
      ),
      homepageUrl: z
        .string()
        .trim()
        .max(
          COMPANY_HOMEPAGE_MAX_LENGTH,
          `홈페이지 주소는 ${COMPANY_HOMEPAGE_MAX_LENGTH}자 이하로 입력해주세요.`,
        )
        .refine(
          (url) => !url || isHttpUrl(url),
          'http:// 또는 https://로 시작하는 주소를 입력해주세요.',
        ),
      introduction: z
        .string()
        .trim()
        .max(
          COMPANY_INTRODUCTION_MAX_LENGTH,
          `소개는 ${COMPANY_INTRODUCTION_MAX_LENGTH.toLocaleString()}자 이하로 입력해주세요.`,
        ),
      // 협약 기간은 MOU 기업만 입력하며, MOU가 아니면 저장할 때 보내지 않는다
      mouStart: z.string(),
      mouEnd: z.string(),
      // 새로 등록할 로고. 형식·크기는 파일을 고를 때 validateCompanyLogo로 검사한다
      logo: z.instanceof(File).nullable(),
    })
    // 서버 규칙: MOU 기업은 체결일·만료일을 함께 입력하고, 만료일은 체결일보다 빠를 수 없다
    .superRefine(({ type, mouStart, mouEnd }, context) => {
      if (type !== 'MOU') return;
      const addIssue = (path: 'mouStart' | 'mouEnd', message: string) =>
        context.addIssue({ code: 'custom', path: [path], message });

      if (!mouStart) addIssue('mouStart', '협약 체결일을 선택해주세요.');
      if (!mouEnd) addIssue('mouEnd', '협약 만료일을 선택해주세요.');
      if (mouStart && mouEnd && mouEnd < mouStart) {
        addIssue('mouEnd', '협약 만료일은 체결일보다 빠를 수 없습니다.');
      }
    });

export const CompanyRegistrationSchema = createCompanyRegistrationSchema();

export type CompanyRegistrationReqType = z.infer<typeof CompanyRegistrationSchema>;
