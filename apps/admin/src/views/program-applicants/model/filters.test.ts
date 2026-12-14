import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './filters.ts';
const { filterApplicants } = await import(modulePath);

const applicants = [
  { id: 1, name: '김민수', studentId: '3101', status: 'CONFIRMED' },
  { id: 2, name: '이서연', studentId: '2105', status: 'WAITING' },
  { id: 3, name: '박지훈', studentId: null, status: 'ATTENDED' },
];

const ids = (result: { id: number }[]) => result.map((applicant) => applicant.id);

test('조건이 없으면 전체 신청자를 반환한다', () => {
  assert.deepEqual(ids(filterApplicants(applicants, { keyword: ' ' })), [1, 2, 3]);
});

test('이름이나 학번으로 검색하고 학번이 없어도 예외가 나지 않는다', () => {
  assert.deepEqual(ids(filterApplicants(applicants, { keyword: '서 연' })), [2]);
  assert.deepEqual(ids(filterApplicants(applicants, { keyword: '310' })), [1]);
});

test('상태와 검색어를 함께 적용한다', () => {
  assert.deepEqual(ids(filterApplicants(applicants, { keyword: '', status: 'ATTENDED' })), [3]);
  assert.deepEqual(ids(filterApplicants(applicants, { keyword: '김', status: 'WAITING' })), []);
});
