import type { ProgramSelectionType } from '@/entities/program';
import type { ProgramApplicationStatusType } from '@/entities/program-applicant';

export interface ApplicantActionType {
  status: ProgramApplicationStatusType;
  label: string;
}

const SELECT: ApplicantActionType = { status: 'CONFIRMED', label: '선발' };
const REJECT: ApplicantActionType = { status: 'REJECTED', label: '미선발' };
const ATTEND: ApplicantActionType = { status: 'ATTENDED', label: '출석' };
const ABSENT: ApplicantActionType = { status: 'ABSENT', label: '불참' };

// 현재 상태에서 관리자가 바꿀 수 있는 다음 상태 목록
export const getApplicantActions = (
  status: ProgramApplicationStatusType,
  selectionType: ProgramSelectionType,
): ApplicantActionType[] => {
  const isReview = selectionType === 'REVIEW';

  switch (status) {
    case 'APPLIED':
    case 'WAITING':
      return [SELECT, REJECT];
    // 선착순은 신청 순서대로 확정되므로 확정을 되돌리는 미선발은 검토 후 선발에서만 허용한다
    case 'CONFIRMED':
      return isReview ? [ATTEND, ABSENT, REJECT] : [ATTEND, ABSENT];
    case 'REJECTED':
      return isReview ? [SELECT] : [];
    // 출석 체크를 잘못 누른 경우를 위해 출석·불참은 서로 바꿀 수 있다
    case 'ATTENDED':
      return [ABSENT];
    case 'ABSENT':
      return [ATTEND];
    case 'CANCELED':
      return [];
  }
};
