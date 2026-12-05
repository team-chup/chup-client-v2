import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './mouExpiry.ts';
const { getMouExpiry, MOU_EXPIRY_WARNING_DAYS } = await import(modulePath);

const today = new Date(2026, 10, 30, 15, 0);

test('MOU 만료일이 없으면 null을 반환한다', () => {
  assert.equal(getMouExpiry(null, today), null);
});

test('남은 날짜를 달력 기준으로 계산한다', () => {
  assert.deepEqual(getMouExpiry('2026-11-30', today), { daysLeft: 0, status: 'EXPIRING' });
  assert.deepEqual(getMouExpiry('2026-12-01T00:00:00', today), {
    daysLeft: 1,
    status: 'EXPIRING',
  });
});

test('만료 임박 기준일을 경계로 상태를 나눈다', () => {
  assert.equal(MOU_EXPIRY_WARNING_DAYS, 30);
  assert.deepEqual(getMouExpiry('2026-12-30', today), { daysLeft: 30, status: 'EXPIRING' });
  assert.deepEqual(getMouExpiry('2026-12-31', today), { daysLeft: 31, status: 'ACTIVE' });
  assert.deepEqual(getMouExpiry('2026-11-29', today), { daysLeft: -1, status: 'EXPIRED' });
});
