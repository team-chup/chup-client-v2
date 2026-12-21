import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './externalApplicationPrefill.ts';
const { getExternalApplicationRegistrationHref, parseExternalApplicationPrefill } = await import(
  modulePath
);

test('회사명과 플랫폼을 담아 지원 현황의 외부 지원 등록 주소를 만든다', () => {
  const href = getExternalApplicationRegistrationHref({
    companyName: '더모먼트 & 파트너스',
    sourcePlatform: '원티드',
  });
  const url = new URL(href, 'https://chup.test');

  assert.equal(url.pathname, '/applications');
  assert.deepEqual(parseExternalApplicationPrefill(url.searchParams), {
    companyName: '더모먼트 & 파트너스',
    sourcePlatform: '원티드',
  });
});

test('플랫폼을 모르면 비워 두고 회사명만 채운다', () => {
  const url = new URL(
    getExternalApplicationRegistrationHref({ companyName: 'CHUP', sourcePlatform: '' }),
    'https://chup.test',
  );

  assert.equal(url.searchParams.has('sourcePlatform'), false);
  assert.deepEqual(parseExternalApplicationPrefill(url.searchParams), {
    companyName: 'CHUP',
    sourcePlatform: '',
  });
});

test('등록 요청이 아닌 주소는 자동 입력하지 않는다', () => {
  assert.equal(parseExternalApplicationPrefill(new URLSearchParams('companyName=CHUP')), null);
  assert.equal(parseExternalApplicationPrefill(new URLSearchParams('register=internal')), null);
});
