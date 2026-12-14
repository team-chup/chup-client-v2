import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './formatProgramSchedule.ts';
const { formatProgramSchedule } = await import(modulePath);

test('같은 날 끝나는 프로그램은 날짜를 한 번만 표시한다', () => {
  const result = formatProgramSchedule('2026-12-21T14:00:00', '2026-12-21T16:30:00');

  assert.match(result, /^2026\. 12\. 21\. \(월\) 14:00 ~ 16:30$/);
});

test('여러 날에 걸친 프로그램은 시작·종료 날짜를 모두 표시한다', () => {
  const result = formatProgramSchedule('2026-12-21T09:00:00', '2026-12-22T18:00:00');

  assert.match(result, /^2026\. 12\. 21\. \(월\) 09:00 ~ 2026\. 12\. 22\. \(화\) 18:00$/);
});

test('해석할 수 없는 일시는 예외 없이 원문을 돌려준다', () => {
  assert.equal(formatProgramSchedule('미정', '2026-12-21T16:00:00'), '미정 ~ 2026-12-21T16:00:00');
});
