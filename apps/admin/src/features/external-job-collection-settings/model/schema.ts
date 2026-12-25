import { z } from 'zod';

import type {
  ExternalJobCareerType,
  ExternalJobCollectionCycleType,
  ExternalPlatformType,
} from '@/entities/external-job';

// 키워드·직무·지역 각각의 입력 제한. 백엔드 계약이 정해지면 서버 제한과 맞춘다
export const COLLECTION_TAG_MAX_COUNT = 20;
export const COLLECTION_TAG_MAX_LENGTH = 30;

const createTagsSchema = (label: string) =>
  z
    .array(z.string().trim().min(1).max(COLLECTION_TAG_MAX_LENGTH))
    .max(
      COLLECTION_TAG_MAX_COUNT,
      `${label} 최대 ${COLLECTION_TAG_MAX_COUNT}개까지 입력할 수 있어요.`,
    );

export const ExternalJobCollectionSettingsSchema = z
  .object({
    enabledPlatforms: z.array(z.custom<ExternalPlatformType>()),
    keywords: createTagsSchema('키워드는'),
    positions: createTagsSchema('직무는'),
    regions: createTagsSchema('지역은'),
    careerTypes: z
      .array(z.custom<ExternalJobCareerType>())
      .min(1, '신입·인턴 중 하나 이상 선택해주세요.'),
    cycle: z.custom<ExternalJobCollectionCycleType>(
      (value) => typeof value === 'string' && value.length > 0,
      '수집 주기를 선택해주세요.',
    ),
  })
  // 조건 없이 켜면 플랫폼의 모든 공고를 수집하게 되므로 키워드나 직무 중 하나는 받는다
  .superRefine(({ enabledPlatforms, keywords, positions }, context) => {
    if (enabledPlatforms.length > 0 && keywords.length === 0 && positions.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['keywords'],
        message: '수집을 켠 플랫폼이 있으면 키워드나 직무를 하나 이상 입력해주세요.',
      });
    }
  });

export type ExternalJobCollectionSettingsReqType = z.infer<
  typeof ExternalJobCollectionSettingsSchema
>;
