import { z } from 'zod';

// 서버(ProgramInputValidator·ProgramWriteRequest)의 입력 길이 제한과 같다
export const PROGRAM_TITLE_MAX_LENGTH = 100;
export const PROGRAM_TYPE_MAX_LENGTH = 50;
export const PROGRAM_DESCRIPTION_MAX_LENGTH = 4000;
export const PROGRAM_TEXT_MAX_LENGTH = 100;
export const PROGRAM_LOCATION_MAX_LENGTH = 200;
export const PROGRAM_CAPACITY_MAX = 1000;
export const PROGRAM_ATTACHMENT_MAX_COUNT = 5;

interface ProgramRegistrationSchemaOptionsType {
  // 유형·소개·장소는 서버에서 선택 입력이라, 비어 있는 기존 프로그램도 저장할 수 있게 수정에서는 필수로 받지 않는다
  isEditMode?: boolean;
  // 수정 시 이미 확정된 인원. 정원을 이보다 줄일 수 없다
  enrolledCount?: number;
  // 서버는 비운 신청 기간을 기존 값 유지로 받아, 이미 등록된 신청 기간은 비울 수 없다
  requiresApplicationPeriod?: boolean;
}

// datetime-local 값(YYYY-MM-DDTHH:mm)은 형식이 같아 문자열 비교로 순서를 판단할 수 있다
export const createProgramRegistrationSchema = ({
  isEditMode = false,
  enrolledCount = 0,
  requiresApplicationPeriod = false,
}: ProgramRegistrationSchemaOptionsType = {}) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, '제목을 입력해주세요.')
        .max(PROGRAM_TITLE_MAX_LENGTH, `제목은 ${PROGRAM_TITLE_MAX_LENGTH}자 이하로 입력해주세요.`),
      // 서버의 유형은 자유 문자열이라 등록 폼에 없는 기존 값도 그대로 받는다
      type: z
        .string()
        .trim()
        .min(isEditMode ? 0 : 1, '유형을 선택해주세요.')
        .max(PROGRAM_TYPE_MAX_LENGTH, `유형은 ${PROGRAM_TYPE_MAX_LENGTH}자 이하여야 합니다.`),
      description: z
        .string()
        .trim()
        .min(isEditMode ? 0 : 1, '소개를 입력해주세요.')
        .max(
          PROGRAM_DESCRIPTION_MAX_LENGTH,
          `소개는 ${PROGRAM_DESCRIPTION_MAX_LENGTH.toLocaleString()}자 이하로 입력해주세요.`,
        ),
      speaker: z
        .string()
        .trim()
        .max(PROGRAM_TEXT_MAX_LENGTH, `연사는 ${PROGRAM_TEXT_MAX_LENGTH}자 이하로 입력해주세요.`),
      relatedCompany: z
        .string()
        .trim()
        .max(
          PROGRAM_TEXT_MAX_LENGTH,
          `관련 기업은 ${PROGRAM_TEXT_MAX_LENGTH}자 이하로 입력해주세요.`,
        ),
      location: z
        .string()
        .trim()
        .min(isEditMode ? 0 : 1, '장소를 입력해주세요.')
        .max(
          PROGRAM_LOCATION_MAX_LENGTH,
          `장소는 ${PROGRAM_LOCATION_MAX_LENGTH}자 이하로 입력해주세요.`,
        ),
      startAt: z.string().min(1, '진행 일시를 선택해주세요.'),
      // 신청 기간은 선택 입력이다. 비워두면 진행 일시 전까지 언제든 신청할 수 있다
      applicationStartAt: z.string(),
      applicationEndAt: z.string(),
      capacity: z
        .number({ error: '정원을 입력해주세요.' })
        .int('정원은 정수로 입력해주세요.')
        .min(1, '정원은 1명 이상이어야 합니다.')
        .max(
          PROGRAM_CAPACITY_MAX,
          `정원은 ${PROGRAM_CAPACITY_MAX.toLocaleString()}명 이하로 입력해주세요.`,
        )
        .min(enrolledCount, `이미 확정된 인원(${enrolledCount}명)보다 적게 설정할 수 없습니다.`),
      // 비워두면 전체 학년이 대상이다
      targetGrades: z.array(z.union([z.literal(1), z.literal(2), z.literal(3)])),
      selectionType: z.enum(['FIRST_COME', 'REVIEW'], { error: '선발 방식을 선택해주세요.' }),
      attachments: z
        .array(z.instanceof(File))
        .max(
          PROGRAM_ATTACHMENT_MAX_COUNT,
          `첨부파일은 최대 ${PROGRAM_ATTACHMENT_MAX_COUNT}개까지 등록할 수 있습니다.`,
        ),
    })
    // 서버 규칙: 신청 시작·마감은 둘 다 있거나 둘 다 없고, 시작 < 마감 ≤ 진행 일시
    .superRefine(({ startAt, applicationStartAt, applicationEndAt }, context) => {
      const addIssue = (path: 'applicationStartAt' | 'applicationEndAt', message: string) =>
        context.addIssue({ code: 'custom', path: [path], message });

      if (!applicationStartAt && !applicationEndAt) {
        if (requiresApplicationPeriod) {
          addIssue('applicationStartAt', '등록된 신청 기간은 비울 수 없습니다.');
        }
        return;
      }
      if (!applicationStartAt || !applicationEndAt) {
        addIssue(
          applicationStartAt ? 'applicationEndAt' : 'applicationStartAt',
          '신청 시작·마감 일시는 함께 입력해주세요.',
        );
        return;
      }
      if (applicationStartAt >= applicationEndAt) {
        addIssue('applicationEndAt', '신청 마감 일시는 신청 시작 일시보다 늦어야 합니다.');
      } else if (startAt && applicationEndAt > startAt) {
        addIssue('applicationEndAt', '신청 마감 일시는 진행 일시보다 늦을 수 없습니다.');
      }
    });

export const ProgramRegistrationSchema = createProgramRegistrationSchema();

export type ProgramRegistrationReqType = z.infer<typeof ProgramRegistrationSchema>;
