import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './formatProgramSchedule.ts';
const { formatProgramSchedule } = await import(modulePath);

test('진행 일시를 날짜·요일과 24시간제 시각으로 표시한다', () => {
  assert.match(formatProgramSchedule('2026-12-21T14:00:00'), /^2026\. 12\. 21\. \(월\) 14:00$/);
  assert.match(formatProgramSchedule('2026-12-22T09:05:00'), /^2026\. 12\. 22\. \(화\) 09:05$/);
});

test('해석할 수 없는 일시는 예외 없이 원문을 돌려준다', () => {
  assert.equal(formatProgramSchedule('미정'), '미정');
});
