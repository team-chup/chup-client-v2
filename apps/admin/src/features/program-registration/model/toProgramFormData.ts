import type { ProgramRegistrationReqType } from './schema';

// 백엔드 프로그램 API가 아직 없어 가정한 요청 형태다.
// multipart의 `request` 파트에 JSON을, `attachments` 파트에 새 파일을 담는다
export const toProgramFormData = (
  { attachments, speaker, companyName, ...body }: ProgramRegistrationReqType,
  retainedAttachmentIds?: number[],
) => {
  const formData = new FormData();
  const request = {
    ...body,
    // 선택 입력은 빈 문자열 대신 null로 보낸다
    speaker: speaker || null,
    companyName: companyName || null,
    // 수정 시 남길 기존 첨부파일. 등록 요청에는 넣지 않는다
    ...(retainedAttachmentIds && { retainedAttachmentIds }),
  };

  formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));
  attachments.forEach((attachment) => formData.append('attachments', attachment));

  return formData;
};
