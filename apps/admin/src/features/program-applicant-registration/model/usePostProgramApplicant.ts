'use client';

import { post } from '@chup/core/shared';
import { toast } from '@chup/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProgramQueryKeys } from '@/entities/program';
import { programApplicantQueryKeys, programApplicantUrl } from '@/entities/program-applicant';

interface PostProgramApplicantParamsType {
  programId: number;
  userId: number;
}

// 관리자가 직접 추가한 학생은 선발 방식과 관계없이 확정 상태로 들어간다(서버 처리).
// 정원 초과·대상 학년 외·중복 신청은 서버가 거절한다
export const usePostProgramApplicant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId, userId }: PostProgramApplicantParamsType) => {
      await post<void>(programApplicantUrl.postApplicant(programId), { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: programApplicantQueryKeys.all() });
      queryClient.invalidateQueries({ queryKey: adminProgramQueryKeys.all() });
      toast.success('학생을 확정 인원으로 추가했습니다.');
    },
  });
};
