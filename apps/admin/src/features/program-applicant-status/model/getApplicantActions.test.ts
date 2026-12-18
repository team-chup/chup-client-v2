import assert from 'node:assert/strict';
import test from 'node:test';

// KST가 아닌 환경에서도 startAt을 KST로 해석하는지 함께 확인한다
process.env.TZ = 'UTC';

const modulePath = './getApplicantActions.ts';
const { getApplicantActions } = await import(modulePath);

const NOW = new Date('2026-12-20T12:00:00+09:00');
const STARTED = '2026-12-20T10:00:00';
const UPCOMING = '2026-12-21T10:00:00';

const labels = (
  status: string,
  attendance: string | null | undefined,
  programStatus: string,
  startAt: string,
) =>
  getApplicantActions({ status, attendance }, { status: programStatus, startAt }, NOW).map(
    ({ label }: { label: string }) => label,
  );

test('검토 대기 신청은 종료·취소되지 않은 프로그램에서 선발·미선발할 수 있다', () => {
  assert.deepEqual(labels('PENDING', null, 'OPEN', UPCOMING), ['선발', '미선발']);
  assert.deepEqual(labels('PENDING', null, 'CLOSED', STARTED), ['선발', '미선발']);
  assert.deepEqual(labels('PENDING', null, 'ENDED', STARTED), []);
  assert.deepEqual(labels('PENDING', null, 'CANCELLED', UPCOMING), []);
});

test('확정·미선발된 신청은 선발 여부를 바꿀 수 없다', () => {
  assert.deepEqual(labels('CONFIRMED', null, 'OPEN', UPCOMING), []);
  assert.deepEqual(labels('REJECTED', null, 'OPEN', UPCOMING), []);
  assert.deepEqual(labels('REJECTED', null, 'CLOSED', STARTED), []);
});

test('출석은 프로그램이 시작한 뒤 확정된 신청자만 기록하고 바꾸거나 지울 수 있다', () => {
  assert.deepEqual(labels('CONFIRMED', null, 'CLOSED', STARTED), ['출석', '불참']);
  assert.deepEqual(labels('CONFIRMED', 'PRESENT', 'ENDED', STARTED), ['불참', '기록 취소']);
  assert.deepEqual(labels('CONFIRMED', 'ABSENT', 'ENDED', STARTED), ['출석', '기록 취소']);
});

test('출석은 브라우저 타임존과 관계없이 KST 시작 시각부터 기록할 수 있다', () => {
  assert.deepEqual(labels('CONFIRMED', null, 'CLOSED', '2026-12-20T12:00:00'), ['출석', '불참']);
  assert.deepEqual(labels('CONFIRMED', null, 'CLOSED', '2026-12-20T12:00:01'), []);
});

test('계약에 없는 상태·출석 값이면 처리 버튼을 보여주지 않는다', () => {
  assert.deepEqual(labels('CONFIRMED', 'LATE', 'CLOSED', STARTED), []);
  assert.deepEqual(labels('CONFIRMED', undefined, 'CLOSED', STARTED), []);
  assert.deepEqual(labels('WAITLISTED', null, 'CLOSED', STARTED), []);
});

test('취소된 프로그램에는 출석을 기록할 수 없다', () => {
  assert.deepEqual(labels('CONFIRMED', null, 'CANCELLED', STARTED), []);
});
