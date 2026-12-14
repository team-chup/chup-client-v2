import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './filters.ts';
const { filterPrograms } = await import(modulePath);

const programs = [
  { id: 1, title: '현직자 특강 Frontend', type: 'LECTURE', status: 'RECRUITING' },
  { id: 2, title: '모의면접 1차', type: 'MOCK_INTERVIEW', status: 'CLOSED' },
  { id: 3, title: '기업설명회', type: 'COMPANY_BRIEFING', status: 'CANCELED' },
];

const ids = (result: { id: number }[]) => result.map((program) => program.id);

test('조건이 없으면 전체 프로그램을 반환한다', () => {
  assert.deepEqual(ids(filterPrograms(programs, { keyword: '  ' })), [1, 2, 3]);
});

test('제목 검색은 대소문자와 공백을 무시한다', () => {
  assert.deepEqual(ids(filterPrograms(programs, { keyword: '특강front END' })), [1]);
});

test('상태와 검색어를 함께 적용한다', () => {
  assert.deepEqual(ids(filterPrograms(programs, { keyword: '', status: 'CLOSED' })), [2]);
  assert.deepEqual(ids(filterPrograms(programs, { keyword: '면접', status: 'RECRUITING' })), []);
});
