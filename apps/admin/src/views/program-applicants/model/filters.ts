import type { ProgramApplicantStateType, ProgramApplicantType } from '@/entities/program-applicant';

export interface ApplicantFiltersType {
  keyword: string;
  state?: ProgramApplicantStateType;
}

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

// 서버 목록 API가 검색·필터를 지원하지 않아 클라이언트에서 거른다
export const filterApplicants = <
  T extends Pick<ProgramApplicantType, 'name' | 'studentId'> & {
    state: ProgramApplicantStateType;
  },
>(
  applicants: T[],
  { keyword, state }: ApplicantFiltersType,
) => {
  const normalizedKeyword = normalize(keyword);

  return applicants.filter(
    (applicant) =>
      (!state || applicant.state === state) &&
      (!normalizedKeyword ||
        normalize(applicant.name).includes(normalizedKeyword) ||
        normalize(applicant.studentId ?? '').includes(normalizedKeyword)),
  );
};
