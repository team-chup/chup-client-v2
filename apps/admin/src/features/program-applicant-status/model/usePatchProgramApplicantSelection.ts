'use client';

import { patch } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys } from '@/entities/program';
import { programApplicantQueryKeys, programApplicantUrl } from '@/entities/program-applicant';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

interface PatchProgramApplicantSelectionParamsType {
  programId: number;
  applicationId: number;
  selected: boolean;
}

export const usePatchProgramApplicantSelection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      programId,
      applicationId,
      selected,
    }: PatchProgramApplicantSelectionParamsType) => {
      await patch<void>(programApplicantUrl.patchApplicantSelection(programId, applicationId), {
        selected,
      });
    },
    onSuccess: async (_, { selected }) => {
      toast.success(selected ? '선발했습니다.' : '미선발 처리했습니다.');
      // 목록이 갱신되기 전에 같은 신청을 다시 처리하지 않도록 refetch가 끝날 때까지 isPending을 유지한다
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: programApplicantQueryKeys.all() }),
        // 확정 인원이 바뀌면 프로그램 목록의 신청 인원과 수정 폼의 정원 검증 기준도 달라진다
        queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() }),
      ]);
    },
    onError: (error) =>
      toast.error(getServerValidationError(error).message ?? '선발 처리에 실패했습니다.'),
  });
};
