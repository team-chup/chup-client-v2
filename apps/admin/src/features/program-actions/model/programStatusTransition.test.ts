import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './programStatusTransition.ts';
const { canChangeProgramStatus, isFinalProgramStatus } = await import(modulePath);

const now = new Date('2026-12-18T12:00:00');
const upcoming = '2026-12-21T14:00:00';
const started = '2026-12-18T09:00:00';

test('취소·종료된 프로그램은 다른 상태로 바꿀 수 없다', () => {
  for (const status of ['CANCELLED', 'ENDED']) {
    assert.equal(isFinalProgramStatus(status), true);
    for (const nextStatus of ['OPEN', 'CLOSED', 'ENDED', 'CANCELLED'].filter((s) => s !== status)) {
      assert.equal(canChangeProgramStatus({ status, startAt: upcoming }, nextStatus, now), false);
    }
  }
});

test('모집중으로는 진행 일시 전에만 바꿀 수 있다', () => {
  assert.equal(canChangeProgramStatus({ status: 'CLOSED', startAt: upcoming }, 'OPEN', now), true);
  assert.equal(canChangeProgramStatus({ status: 'CLOSED', startAt: started }, 'OPEN', now), false);
  assert.equal(canChangeProgramStatus({ status: 'CLOSED', startAt: '미정' }, 'OPEN', now), false);
});

test('모집중·마감 프로그램은 마감·종료·취소로 바꿀 수 있다', () => {
  for (const status of ['OPEN', 'CLOSED']) {
    assert.equal(isFinalProgramStatus(status), false);
    for (const nextStatus of ['CLOSED', 'ENDED', 'CANCELLED']) {
      assert.equal(canChangeProgramStatus({ status, startAt: started }, nextStatus, now), true);
    }
  }
});
