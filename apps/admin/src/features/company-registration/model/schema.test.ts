import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './schema.ts';
const { COMPANY_LOGO_MAX_SIZE, createCompanyRegistrationSchema, validateCompanyLogo } =
  await import(modulePath);

const validBody = {
  name: '더모먼트',
  type: 'GENERAL',
  homepageUrl: '',
  introduction: '',
  mouStart: '',
  mouEnd: '',
  logo: null,
};

const getIssues = (body: object, options?: object) => {
  const result = createCompanyRegistrationSchema(options).safeParse(body);

  return result.success
    ? []
    : result.error.issues.map(({ path, message }: { path: string[]; message: string }) => ({
        path: path.join('.'),
        message,
      }));
};

test('일반 기업은 기업명과 유형만 있으면 통과한다', () => {
  assert.deepEqual(getIssues(validBody), []);
});

test('기업명은 앞뒤 공백을 빼고 비어 있으면 안 된다', () => {
  assert.deepEqual(getIssues({ ...validBody, name: '   ' }), [
    { path: 'name', message: '기업명을 입력해주세요.' },
  ]);
});

test('이미 등록된 기업명은 앞뒤 공백을 빼고 비교해 거른다', () => {
  assert.deepEqual(
    getIssues({ ...validBody, name: ' 더모먼트 ' }, { existingNames: ['더모먼트'] }),
    [{ path: 'name', message: '이미 등록된 기업명입니다.' }],
  );
});

test('유형을 고르지 않으면 거른다', () => {
  assert.deepEqual(getIssues({ ...validBody, type: undefined }), [
    { path: 'type', message: '기업 유형을 선택해주세요.' },
  ]);
});

test('홈페이지는 http(s) 주소만 받는다', () => {
  assert.deepEqual(getIssues({ ...validBody, homepageUrl: 'https://themoment.team' }), []);
  assert.deepEqual(getIssues({ ...validBody, homepageUrl: 'themoment.team' }), [
    { path: 'homepageUrl', message: 'http:// 또는 https://로 시작하는 주소를 입력해주세요.' },
  ]);
  assert.equal(getIssues({ ...validBody, homepageUrl: 'javascript:alert(1)' }).length, 1);
});

test('MOU 기업은 협약 체결일·만료일이 모두 필요하다', () => {
  assert.deepEqual(getIssues({ ...validBody, type: 'MOU' }), [
    { path: 'mouStart', message: '협약 체결일을 선택해주세요.' },
    { path: 'mouEnd', message: '협약 만료일을 선택해주세요.' },
  ]);
});

test('MOU 협약 만료일은 체결일보다 빠를 수 없고 같은 날은 허용한다', () => {
  const mou = { ...validBody, type: 'MOU' };

  assert.deepEqual(getIssues({ ...mou, mouStart: '2026-03-01', mouEnd: '2026-02-28' }), [
    { path: 'mouEnd', message: '협약 만료일은 체결일보다 빠를 수 없습니다.' },
  ]);
  assert.deepEqual(getIssues({ ...mou, mouStart: '2026-03-01', mouEnd: '2026-03-01' }), []);
});

test('MOU가 아니면 남아 있는 협약 기간은 검증하지 않는다', () => {
  assert.deepEqual(getIssues({ ...validBody, mouStart: '2026-03-01', mouEnd: '2026-01-01' }), []);
});

test('로고는 PNG·JPG·WebP만 5MB 이하로 받는다', () => {
  assert.equal(validateCompanyLogo(new File(['a'], 'logo.png', { type: 'image/png' })), undefined);
  assert.equal(
    validateCompanyLogo(new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })),
    '로고는 PNG, JPG, WebP 이미지만 등록할 수 있습니다.',
  );
  assert.equal(
    validateCompanyLogo(
      new File([new Uint8Array(COMPANY_LOGO_MAX_SIZE + 1)], 'logo.jpg', { type: 'image/jpeg' }),
    ),
    '로고는 5MB 이하로 등록해주세요.',
  );
});
