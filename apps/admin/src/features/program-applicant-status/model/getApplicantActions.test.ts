import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './getApplicantActions.ts';
const { getApplicantActions } = await import(modulePath);

const labels = (status: string, selectionType: string) =>
  getApplicantActions(status, selectionType).map(({ label }: { label: string }) => label);

test('신청·대기 상태는 선발 방식과 관계없이 선발·미선발할 수 있다', () => {
  for (const selectionType of ['FIRST_COME', 'REVIEW']) {
    assert.deepEqual(labels('APPLIED', selectionType), ['선발', '미선발']);
    assert.deepEqual(labels('WAITING', selectionType), ['선발', '미선발']);
  }
});

test('확정을 되돌리는 미선발은 검토 후 선발에서만 가능하다', () => {
  assert.deepEqual(labels('CONFIRMED', 'FIRST_COME'), ['출석', '불참']);
  assert.deepEqual(labels('CONFIRMED', 'REVIEW'), ['출석', '불참', '미선발']);
  assert.deepEqual(labels('REJECTED', 'FIRST_COME'), []);
  assert.deepEqual(labels('REJECTED', 'REVIEW'), ['선발']);
});

test('출석·불참은 서로 바꿀 수 있고 취소된 신청은 처리할 수 없다', () => {
  assert.deepEqual(labels('ATTENDED', 'FIRST_COME'), ['불참']);
  assert.deepEqual(labels('ABSENT', 'REVIEW'), ['출석']);
  assert.deepEqual(labels('CANCELED', 'REVIEW'), []);
});
