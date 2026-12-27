import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './isHttpUrl.ts';
const { isHttpUrl } = await import(modulePath);

test('http(s) 주소만 허용한다', () => {
  assert.equal(isHttpUrl('https://www.saramin.co.kr/zf_user/jobs/view?rec_idx=1'), true);
  assert.equal(isHttpUrl('http://example.com'), true);
});

test('다른 스킴이나 주소가 아닌 값은 거른다', () => {
  assert.equal(isHttpUrl('javascript:alert(1)'), false);
  assert.equal(isHttpUrl(' JavaScript:alert(1)'), false);
  assert.equal(isHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isHttpUrl('/jobs/1'), false);
  assert.equal(isHttpUrl(''), false);
});
