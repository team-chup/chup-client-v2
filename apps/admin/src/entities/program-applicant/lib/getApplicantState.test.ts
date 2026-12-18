import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './getApplicantState.ts';
const { getApplicantState } = await import(modulePath);

test('확정된 신청자는 출석 기록이 있으면 출석·불참 상태다', () => {
  assert.equal(getApplicantState({ status: 'CONFIRMED', attendance: null }), 'CONFIRMED');
  assert.equal(getApplicantState({ status: 'CONFIRMED', attendance: 'PRESENT' }), 'PRESENT');
  assert.equal(getApplicantState({ status: 'CONFIRMED', attendance: 'ABSENT' }), 'ABSENT');
});

test('확정되지 않은 신청자는 신청 상태를 그대로 쓴다', () => {
  assert.equal(getApplicantState({ status: 'PENDING', attendance: null }), 'PENDING');
  assert.equal(getApplicantState({ status: 'REJECTED', attendance: 'PRESENT' }), 'REJECTED');
});
