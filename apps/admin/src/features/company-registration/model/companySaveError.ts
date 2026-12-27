interface RequestErrorType {
  code?: string;
  response?: {
    status?: number;
  };
}

// 기업 정보는 저장했지만 로고 요청이 실패했을 때 던진다. 등록이면 다시 등록하지 않도록 생성된 id를 넘긴다
export class CompanyLogoSaveError extends Error {
  companyId: number;

  constructor(companyId: number, cause: unknown) {
    super('기업 로고 저장에 실패했습니다.', { cause });
    this.name = 'CompanyLogoSaveError';
    this.companyId = companyId;
  }
}

const toRequestError = (error: unknown) =>
  (typeof error === 'object' && error !== null ? error : {}) as RequestErrorType;

export const isCompanyNameConflict = (error: unknown) =>
  toRequestError(error).response?.status === 409;

export const getCompanySaveErrorMessage = (error: unknown) => {
  // timeout은 서버가 요청을 이미 처리했을 수 있어 바로 다시 등록하면 중복 기업명으로 거절될 수 있다
  if (toRequestError(error).code === 'ECONNABORTED') {
    return '서버 응답이 늦어 저장 결과를 확인하지 못했습니다. 기업 목록에서 반영 여부를 확인한 뒤 다시 시도해주세요.';
  }

  return '기업 저장에 실패했습니다.';
};

export const getCompanyLogoErrorMessage = (error: unknown) =>
  toRequestError(error).response?.status === 413
    ? '로고는 5MB 이하로 등록해주세요.'
    : '로고를 저장하지 못했습니다.';
