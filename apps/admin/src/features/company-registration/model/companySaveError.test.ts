import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './companySaveError.ts';
const {
  CompanyLogoSaveError,
  getCompanyLogoErrorMessage,
  getCompanySaveErrorMessage,
  isCompanyNameConflict,
} = await import(modulePath);

test('409는 중복 기업명으로 본다', () => {
  assert.equal(isCompanyNameConflict({ response: { status: 409 } }), true);
  assert.equal(isCompanyNameConflict({ response: { status: 400 } }), false);
  assert.equal(isCompanyNameConflict(null), false);
});

test('응답 지연은 반영 여부를 확인하도록 안내한다', () => {
  assert.match(getCompanySaveErrorMessage({ code: 'ECONNABORTED' }), /반영 여부를 확인/);
  assert.equal(getCompanySaveErrorMessage(new Error()), '기업 저장에 실패했습니다.');
});

test('로고 413은 용량 안내를 보여준다', () => {
  assert.equal(
    getCompanyLogoErrorMessage({ response: { status: 413 } }),
    '로고는 5MB 이하로 등록해주세요.',
  );
  assert.equal(getCompanyLogoErrorMessage(undefined), '로고를 저장하지 못했습니다.');
});

test('로고 저장 오류는 생성된 기업 id와 원인을 담는다', () => {
  const cause = { response: { status: 413 } };
  const error = new CompanyLogoSaveError(7, cause);

  assert.equal(error.companyId, 7);
  assert.equal(error.cause, cause);
  assert.ok(error instanceof Error);
});
