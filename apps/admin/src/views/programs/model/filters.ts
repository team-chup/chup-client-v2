import type { AdminProgramType, ProgramStatusType } from '@/entities/program';

export interface ProgramFiltersType {
  keyword: string;
  status?: ProgramStatusType;
}

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

// 서버 목록 API가 검색·필터를 지원하는지 확정되지 않아 클라이언트에서 거른다
export const filterPrograms = (
  programs: AdminProgramType[],
  { keyword, status }: ProgramFiltersType,
) => {
  const normalizedKeyword = normalize(keyword);

  return programs.filter(
    (program) =>
      (!status || program.status === status) &&
      (!normalizedKeyword || normalize(program.title).includes(normalizedKeyword)),
  );
};
