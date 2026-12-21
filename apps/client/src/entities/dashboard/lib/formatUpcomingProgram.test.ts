import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './formatUpcomingProgram.ts';
const { formatProgramDDay, formatProgramStartAt, formatRemainingSeats } = await import(modulePath);

test('진행 일시를 월·일·요일·시각으로 보여준다', () => {
  assert.equal(formatProgramStartAt('2026-12-24T14:30:00'), '12월 24일 (목) 14:30');
});

test('해석할 수 없는 일시는 원문을 보여준다', () => {
  assert.equal(formatProgramStartAt('일정 미정'), '일정 미정');
});

test('당일은 D-Day, 이후는 D-n으로 보여준다', () => {
  assert.equal(formatProgramDDay(0), 'D-Day');
  assert.equal(formatProgramDDay(3), 'D-3');
});

test('남은 자리가 없으면 정원 마감으로 보여준다', () => {
  assert.equal(formatRemainingSeats(0, 30), '정원 마감');
  assert.equal(formatRemainingSeats(5, 30), '남은 자리 5/30');
});
