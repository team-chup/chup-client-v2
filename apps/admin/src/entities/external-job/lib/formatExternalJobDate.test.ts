import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './formatExternalJobDate.ts';
const { formatExternalJobDate, formatExternalJobDateTime } = await import(modulePath);

test('날짜와 일시를 점으로 구분한 날짜로 보여준다', () => {
  assert.equal(formatExternalJobDate('2026-12-31'), '2026.12.31');
  assert.equal(formatExternalJobDate('2026-12-24T23:30:00'), '2026.12.24');
});

test('형식이 다르면 원문을 그대로 보여준다', () => {
  assert.equal(formatExternalJobDate('상시'), '상시');
});

test('일시는 분까지 보여주고, 시간이 없으면 날짜만 보여준다', () => {
  assert.equal(formatExternalJobDateTime('2026-12-24T09:05:31'), '2026.12.24 09:05');
  assert.equal(formatExternalJobDateTime('2026-12-24'), '2026.12.24');
});
