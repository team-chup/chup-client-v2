import type {
  ProgramApplicantType,
  ProgramApplicationStatusType,
} from '@/entities/program-applicant';

export interface ApplicantFiltersType {
  keyword: string;
  status?: ProgramApplicationStatusType;
}

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

// 서버 목록 API가 검색·필터를 지원하는지 확정되지 않아 클라이언트에서 거른다
export const filterApplicants = (
  applicants: ProgramApplicantType[],
  { keyword, status }: ApplicantFiltersType,
) => {
  const normalizedKeyword = normalize(keyword);

  return applicants.filter(
    (applicant) =>
      (!status || applicant.status === status) &&
      (!normalizedKeyword ||
        normalize(applicant.name).includes(normalizedKeyword) ||
        normalize(applicant.studentId ?? '').includes(normalizedKeyword)),
  );
};
