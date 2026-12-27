import type { CompanyRegistrationReqType } from './schema';

// 서버 CompanyRequest 형태로 바꾼다. 등록(POST)과 수정(PATCH)이 같은 형태를 쓴다
// - 소개·홈페이지는 빈 문자열을 그대로 보낸다. PATCH에서 생략은 기존 값 유지, ""는 값 삭제다
// - MOU가 아니면 협약 기간을 null로 보낸다. 서버는 MOU가 아닌 유형으로 바꾸면 기존 기간을 지운다
export const toCompanyRequest = (body: CompanyRegistrationReqType) => {
  const isMou = body.type === 'MOU';

  return {
    name: body.name,
    type: body.type,
    introduction: body.introduction,
    homepageUrl: body.homepageUrl,
    mouStart: isMou ? body.mouStart : null,
    mouEnd: isMou ? body.mouEnd : null,
  };
};
