import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './summarizeApplicants.ts';
const { summarizeApplicants, summarizeAttendance } = await import(modulePath);

const applicant = (status: string, attendance: string | null = null) => ({ status, attendance });

test('출석·불참이 기록된 인원도 확정 인원에 포함한다', () => {
  const summary = summarizeApplicants([
    applicant('CONFIRMED'),
    applicant('CONFIRMED', 'PRESENT'),
    applicant('CONFIRMED', 'ABSENT'),
    applicant('PENDING'),
    applicant('REJECTED'),
  ]);

  assert.deepEqual(summary, {
    confirmed: 3,
    pending: 1,
    rejected: 1,
    attended: 1,
    absent: 1,
    attendanceRate: 50,
  });
});

test('확정되지 않은 신청의 출석 기록은 세지 않는다', () => {
  const summary = summarizeApplicants([applicant('REJECTED', 'PRESENT')]);

  assert.equal(summary.attended, 0);
  assert.equal(summary.attendanceRate, null);
});

test('출석을 기록한 인원이 없으면 출석률은 null이다', () => {
  assert.equal(
    summarizeApplicants([applicant('CONFIRMED'), applicant('PENDING')]).attendanceRate,
    null,
  );
  assert.equal(summarizeApplicants([]).attendanceRate, null);
});

test('출석률은 반올림한 백분율이다', () => {
  assert.equal(summarizeAttendance(['PRESENT', 'PRESENT', 'ABSENT']).attendanceRate, 67);
});
