import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './filters.ts';
const { filterExternalJobs } = await import(modulePath);

const baseJob = {
  platformJobId: '1',
  externalUrl: 'https://example.com',
  recruitEnd: null,
  collectedAt: '2026-12-20T09:00:00',
  status: 'RECRUITING',
  closedReason: null,
};

const jobs = [
  {
    ...baseJob,
    id: 1,
    platform: 'SARAMIN',
    companyName: '(주)더모먼트',
    company: { id: 10, name: '더모먼트' },
    title: '프론트엔드 신입',
    isVisible: true,
  },
  {
    ...baseJob,
    id: 2,
    platform: 'WANTED',
    companyName: 'CHUP Labs',
    company: null,
    title: 'Backend Intern',
    isVisible: false,
  },
  {
    ...baseJob,
    id: 3,
    platform: 'SARAMIN',
    companyName: '한국전력공사',
    company: null,
    title: '전산직 채용',
    isVisible: false,
  },
];

const ids = (result: { id: number }[]) => result.map((job) => job.id);

test('조건이 없으면 전체 공고를 반환한다', () => {
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: ' ' })), [1, 2, 3]);
});

test('플랫폼과 노출 여부를 함께 거른다', () => {
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: '', platform: 'SARAMIN' })), [1, 3]);
  assert.deepEqual(
    ids(filterExternalJobs(jobs, { keyword: '', platform: 'SARAMIN', visibility: 'HIDDEN' })),
    [3],
  );
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: '', visibility: 'VISIBLE' })), [1]);
});

test('검색어는 공고 제목·원문 회사명·매칭 기업명에서 대소문자와 공백을 무시하고 찾는다', () => {
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: 'backend intern' })), [2]);
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: 'chuplabs' })), [2]);
  assert.deepEqual(ids(filterExternalJobs(jobs, { keyword: '더모먼트' })), [1]);
});
