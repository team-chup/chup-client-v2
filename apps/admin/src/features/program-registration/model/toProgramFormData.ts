import type { ProgramRegistrationReqType } from './schema';

interface ProgramModifyOptionsType {
  // 삭제할 기존 첨부파일 id
  removeAttachmentIds: number[];
}

// 서버 ProgramWriteRequest 형태로 바꾼다. 수정 옵션이 없으면 등록 요청이다
// - 선택 텍스트는 빈 문자열을 그대로 보낸다. PATCH에서 null은 기존 값 유지, ""는 값 삭제다
// - 신청 기간이 비어 있으면 null을 보낸다(일시는 빈 문자열로 지울 수 없다)
// - 선발 방식은 등록 후 바꿀 수 없어 수정 요청에는 넣지 않는다
export const toProgramRequest = (
  body: ProgramRegistrationReqType,
  modifyOptions?: ProgramModifyOptionsType,
) => ({
  title: body.title,
  type: body.type,
  description: body.description,
  speaker: body.speaker,
  relatedCompany: body.relatedCompany,
  location: body.location,
  startAt: body.startAt,
  applicationStartAt: body.applicationStartAt || null,
  applicationEndAt: body.applicationEndAt || null,
  capacity: body.capacity,
  targetGrades: body.targetGrades,
  ...(modifyOptions
    ? { removeAttachmentIds: modifyOptions.removeAttachmentIds }
    : { selectionType: body.selectionType }),
});

// multipart의 `program` 파트에 JSON을, `attachments` 파트에 새 파일을 담는다
export const toProgramFormData = (
  body: ProgramRegistrationReqType,
  modifyOptions?: ProgramModifyOptionsType,
) => {
  const formData = new FormData();

  formData.append(
    'program',
    new Blob([JSON.stringify(toProgramRequest(body, modifyOptions))], {
      type: 'application/json',
    }),
  );
  body.attachments.forEach((attachment) => formData.append('attachments', attachment));

  return formData;
};
