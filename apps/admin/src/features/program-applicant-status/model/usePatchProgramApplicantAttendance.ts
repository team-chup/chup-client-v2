'use client';

import { patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  PROGRAM_APPLICANT_STATE_META,
  programApplicantQueryKeys,
  programApplicantUrl,
  type ProgramAttendanceType,
} from '@/entities/program-applicant';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface PatchProgramApplicantAttendanceParamsType {
  programId: number;
  applicationId: number;
  // null이면 출석 기록을 지운다
  attendance: ProgramAttendanceType | null;
}

export const usePatchProgramApplicantAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      programId,
      applicationId,
      attendance,
    }: PatchProgramApplicantAttendanceParamsType) => {
      await patch<void>(programApplicantUrl.patchApplicantAttendance(programId, applicationId), {
        attendance,
      });
    },
    onSuccess: async (_, { attendance }) => {
      toast.success(
        attendance
          ? `${PROGRAM_APPLICANT_STATE_META[attendance].label} 처리했습니다.`
          : '출석 기록을 지웠습니다.',
      );
      // 출석은 확정 인원에 영향이 없어 신청자 목록과 학생별 출석 이력만 갱신한다.
      // 목록이 갱신되기 전에 다시 누르지 않도록 refetch가 끝날 때까지 isPending을 유지한다
      await queryClient.invalidateQueries({ queryKey: programApplicantQueryKeys.all() });
    },
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '출석 기록에 실패했습니다.'),
  });
};
