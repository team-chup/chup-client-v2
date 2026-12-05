import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './filters.ts';
const { filterCompanies } = await import(modulePath);

const companies = [
  { id: 1, name: '더모먼트 주식회사', type: 'MOU', jobPostingCount: 2, mouEndDate: '2027-01-01' },
  { id: 2, name: 'CHUP Labs', type: 'GENERAL', jobPostingCount: 0, mouEndDate: null },
  { id: 3, name: '한국전력공사', type: 'PUBLIC_CORPORATION', jobPostingCount: 1, mouEndDate: null },
];

const ids = (result: { id: number }[]) => result.map((company) => company.id);

test('조건이 없으면 전체 기업을 반환한다', () => {
  assert.deepEqual(ids(filterCompanies(companies, { keyword: '  ' })), [1, 2, 3]);
});

test('기업명 검색은 대소문자와 공백을 무시한다', () => {
  assert.deepEqual(ids(filterCompanies(companies, { keyword: 'chuplabs' })), [2]);
  assert.deepEqual(ids(filterCompanies(companies, { keyword: '더 모먼트' })), [1]);
});

test('유형 필터와 검색어를 함께 적용한다', () => {
  assert.deepEqual(ids(filterCompanies(companies, { keyword: '', type: 'MOU' })), [1]);
  assert.deepEqual(ids(filterCompanies(companies, { keyword: '한국', type: 'GENERAL' })), []);
});
