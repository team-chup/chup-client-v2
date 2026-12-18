interface RequestErrorType {
  code?: string;
  response?: {
    status?: number;
  };
}

export const getProgramSaveErrorMessage = (error: unknown) => {
  const { code, response } = (
    typeof error === 'object' && error !== null ? error : {}
  ) as RequestErrorType;

  if (response?.status === 413) {
    return '첨부파일 용량이 너무 큽니다. 파일당 20MB 이하로 첨부해주세요.';
  }
  // timeout은 서버가 요청을 이미 처리했을 수 있어 바로 다시 저장하면 중복 등록될 수 있다
  if (code === 'ECONNABORTED') {
    return '서버 응답이 늦어 저장 결과를 확인하지 못했습니다. 프로그램 목록에서 반영 여부를 확인한 뒤 다시 시도해주세요.';
  }

  return '프로그램 저장에 실패했습니다.';
};
