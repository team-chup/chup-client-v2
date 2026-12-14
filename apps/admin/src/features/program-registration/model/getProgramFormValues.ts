import type { DefaultValues } from 'react-hook-form';

import type { AdminProgramDetailType } from '@/entities/program';

import type { ProgramRegistrationReqType } from './schema';

// datetime-local 입력은 초 단위를 받지 않으므로 서버 일시(YYYY-MM-DDTHH:mm:ss)를 분 단위로 자른다
const toDateTimeInputValue = (value: string) => value.slice(0, 16);

export const getProgramFormValues = (
  program?: AdminProgramDetailType,
): DefaultValues<ProgramRegistrationReqType> =>
  program
    ? {
        title: program.title,
        type: program.type,
        description: program.description,
        speaker: program.speaker ?? '',
        companyName: program.companyName ?? '',
        place: program.place,
        startAt: toDateTimeInputValue(program.startAt),
        endAt: toDateTimeInputValue(program.endAt),
        applyStartAt: toDateTimeInputValue(program.applyStartAt),
        applyEndAt: toDateTimeInputValue(program.applyEndAt),
        capacity: program.capacity,
        targetGrades: program.targetGrades,
        selectionType: program.selectionType,
        attachments: [],
      }
    : {
        title: '',
        description: '',
        speaker: '',
        companyName: '',
        place: '',
        startAt: '',
        endAt: '',
        applyStartAt: '',
        applyEndAt: '',
        capacity: Number.NaN,
        targetGrades: [],
        selectionType: 'FIRST_COME',
        attachments: [],
      };
