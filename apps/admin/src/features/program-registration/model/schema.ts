import { z } from 'zod';

export const PROGRAM_TITLE_MAX_LENGTH = 100;
export const PROGRAM_DESCRIPTION_MAX_LENGTH = 5000;
export const PROGRAM_TEXT_MAX_LENGTH = 100;
export const PROGRAM_CAPACITY_MAX = 1000;
export const PROGRAM_ATTACHMENT_MAX_COUNT = 5;

// datetime-local 값(YYYY-MM-DDTHH:mm)은 형식이 같아 문자열 비교로 순서를 판단할 수 있다
const dateTime = (message: string) => z.string().min(1, message);

// 수정 시 이미 확정된 인원보다 정원을 줄일 수 없어 확정 인원을 받아 스키마를 만든다
export const createProgramRegistrationSchema = (confirmedCount = 0) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, '제목을 입력해주세요.')
        .max(PROGRAM_TITLE_MAX_LENGTH, `제목은 ${PROGRAM_TITLE_MAX_LENGTH}자 이하로 입력해주세요.`),
      type: z.enum(['LECTURE', 'MENTORING', 'MOCK_INTERVIEW', 'COMPANY_BRIEFING', 'ETC'], {
        error: '유형을 선택해주세요.',
      }),
      description: z
        .string()
        .trim()
        .min(1, '소개를 입력해주세요.')
        .max(
          PROGRAM_DESCRIPTION_MAX_LENGTH,
          `소개는 ${PROGRAM_DESCRIPTION_MAX_LENGTH.toLocaleString()}자 이하로 입력해주세요.`,
        ),
      speaker: z
        .string()
        .trim()
        .max(PROGRAM_TEXT_MAX_LENGTH, `연사는 ${PROGRAM_TEXT_MAX_LENGTH}자 이하로 입력해주세요.`),
      companyName: z
        .string()
        .trim()
        .max(
          PROGRAM_TEXT_MAX_LENGTH,
          `관련 기업은 ${PROGRAM_TEXT_MAX_LENGTH}자 이하로 입력해주세요.`,
        ),
      place: z
        .string()
        .trim()
        .min(1, '장소를 입력해주세요.')
        .max(PROGRAM_TEXT_MAX_LENGTH, `장소는 ${PROGRAM_TEXT_MAX_LENGTH}자 이하로 입력해주세요.`),
      startAt: dateTime('진행 시작 일시를 선택해주세요.'),
      endAt: dateTime('진행 종료 일시를 선택해주세요.'),
      applyStartAt: dateTime('신청 시작 일시를 선택해주세요.'),
      applyEndAt: dateTime('신청 마감 일시를 선택해주세요.'),
      capacity: z
        .number({ error: '정원을 입력해주세요.' })
        .int('정원은 정수로 입력해주세요.')
        .min(1, '정원은 1명 이상이어야 합니다.')
        .max(
          PROGRAM_CAPACITY_MAX,
          `정원은 ${PROGRAM_CAPACITY_MAX.toLocaleString()}명 이하로 입력해주세요.`,
        )
        .min(confirmedCount, `이미 확정된 인원(${confirmedCount}명)보다 적게 설정할 수 없습니다.`),
      targetGrades: z
        .array(z.union([z.literal(1), z.literal(2), z.literal(3)]))
        .min(1, '대상 학년을 하나 이상 선택해주세요.'),
      selectionType: z.enum(['FIRST_COME', 'REVIEW'], { error: '선발 방식을 선택해주세요.' }),
      attachments: z
        .array(z.instanceof(File))
        .max(
          PROGRAM_ATTACHMENT_MAX_COUNT,
          `첨부파일은 최대 ${PROGRAM_ATTACHMENT_MAX_COUNT}개까지 등록할 수 있습니다.`,
        ),
    })
    .refine(({ startAt, endAt }) => startAt < endAt, {
      path: ['endAt'],
      message: '진행 종료 일시는 시작 일시보다 늦어야 합니다.',
    })
    .refine(({ applyStartAt, applyEndAt }) => applyStartAt < applyEndAt, {
      path: ['applyEndAt'],
      message: '신청 마감 일시는 신청 시작 일시보다 늦어야 합니다.',
    })
    .refine(({ applyEndAt, startAt }) => applyEndAt <= startAt, {
      path: ['applyEndAt'],
      message: '신청 마감 일시는 진행 시작 일시보다 늦을 수 없습니다.',
    });

export const ProgramRegistrationSchema = createProgramRegistrationSchema();

export type ProgramRegistrationReqType = z.infer<typeof ProgramRegistrationSchema>;
