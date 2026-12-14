import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './summarizeApplicants.ts';
const { summarizeApplicants } = await import(modulePath);

const withStatuses = (...statuses: string[]) => statuses.map((status) => ({ status }));

test('출석·불참도 확정 인원에 포함한다', () => {
  const summary = summarizeApplicants(
    withStatuses('CONFIRMED', 'ATTENDED', 'ABSENT', 'WAITING', 'APPLIED', 'REJECTED', 'CANCELED'),
  );

  assert.deepEqual(summary, {
    confirmed: 3,
    waiting: 1,
    pending: 1,
    attended: 1,
    absent: 1,
    attendanceRate: 50,
  });
});

test('출석 체크한 인원이 없으면 출석률은 null이다', () => {
  assert.equal(summarizeApplicants(withStatuses('CONFIRMED', 'APPLIED')).attendanceRate, null);
  assert.equal(summarizeApplicants([]).attendanceRate, null);
});

test('출석률은 반올림한 백분율이다', () => {
  assert.equal(
    summarizeApplicants(withStatuses('ATTENDED', 'ATTENDED', 'ABSENT')).attendanceRate,
    67,
  );
});
