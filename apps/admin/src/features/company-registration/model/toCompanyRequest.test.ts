import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './toCompanyRequest.ts';
const { toCompanyRequest } = await import(modulePath);

const body = {
  name: '더모먼트',
  type: 'MOU',
  homepageUrl: '',
  introduction: '광주 소프트웨어 기업',
  mouStart: '2026-03-01',
  mouEnd: '2028-02-29',
  logo: null,
};

test('MOU 기업은 협약 기간을 함께 보낸다', () => {
  assert.deepEqual(toCompanyRequest(body), {
    name: '더모먼트',
    type: 'MOU',
    introduction: '광주 소프트웨어 기업',
    homepageUrl: '',
    mouStart: '2026-03-01',
    mouEnd: '2028-02-29',
  });
});

test('MOU가 아니면 입력해 둔 협약 기간을 null로 보낸다', () => {
  const request = toCompanyRequest({ ...body, type: 'GENERAL' });

  assert.equal(request.mouStart, null);
  assert.equal(request.mouEnd, null);
});

test('비운 소개·홈페이지는 수정 시 지워지도록 빈 문자열을 그대로 보낸다', () => {
  const request = toCompanyRequest({ ...body, introduction: '' });

  assert.equal(request.introduction, '');
  assert.equal(request.homepageUrl, '');
});
