import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './companyLogoChange.ts';
const { getCompanyLogoChange } = await import(modulePath);

const logo = new File(['a'], 'logo.png', { type: 'image/png' });

test('새 로고를 고르면 기존 로고가 있어도 업로드로 교체한다', () => {
  assert.deepEqual(
    getCompanyLogoChange({ logo, hasExistingLogo: true, isExistingLogoRemoved: true }),
    { action: 'UPLOAD', file: logo },
  );
});

test('기존 로고만 지우면 삭제를 요청한다', () => {
  assert.deepEqual(
    getCompanyLogoChange({ logo: null, hasExistingLogo: true, isExistingLogoRemoved: true }),
    { action: 'DELETE' },
  );
});

test('로고를 건드리지 않았거나 원래 없었으면 요청하지 않는다', () => {
  assert.deepEqual(
    getCompanyLogoChange({ logo: null, hasExistingLogo: true, isExistingLogoRemoved: false }),
    { action: 'KEEP' },
  );
  assert.deepEqual(
    getCompanyLogoChange({ logo: null, hasExistingLogo: false, isExistingLogoRemoved: true }),
    { action: 'KEEP' },
  );
});
