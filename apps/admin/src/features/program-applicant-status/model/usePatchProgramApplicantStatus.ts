'use client';

import { patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys } from '@/entities/program';
import {
  PROGRAM_APPLICATION_STATUS_META,
  programApplicantQueryKeys,
  programApplicantUrl,
  type ProgramApplicationStatusType,
} from '@/entities/program-applicant';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface PatchProgramApplicantStatusParamsType {
  programId: number;
  applicationId: number;
  status: ProgramApplicationStatusType;
}

export const usePatchProgramApplicantStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      programId,
      applicationId,
      status,
    }: PatchProgramApplicantStatusParamsType) => {
      await patch<void>(programApplicantUrl.patchApplicantStatus(programId, applicationId), {
        status,
      });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: programApplicantQueryKeys.all() });
      // 확정 인원이 바뀌면 프로그램 목록의 신청 인원과 수정 폼의 정원 검증 기준도 달라진다
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success(`${PROGRAM_APPLICATION_STATUS_META[status].label} 처리했습니다.`);
    },
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '신청 상태 변경에 실패했습니다.'),
  });
};
