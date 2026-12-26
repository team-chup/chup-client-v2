import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './schema.ts';
const { ExternalJobCollectionSettingsSchema } = await import(modulePath);

const validBody = {
  enabledPlatforms: ['SARAMIN'],
  keywords: ['프론트엔드'],
  positions: [],
  regions: ['광주'],
  careerTypes: ['NEWCOMER', 'INTERN'],
  cycle: 'DAILY',
};

const getIssues = (body: object) => {
  const result = ExternalJobCollectionSettingsSchema.safeParse(body);

  return result.success
    ? []
    : result.error.issues.map(({ path, message }: { path: string[]; message: string }) => ({
        path: path.join('.'),
        message,
      }));
};

test('키워드와 경력 구분, 주기가 있으면 통과한다', () => {
  assert.deepEqual(getIssues(validBody), []);
});

test('키워드 대신 직무만 있어도 통과한다', () => {
  assert.deepEqual(getIssues({ ...validBody, keywords: [], positions: ['백엔드'] }), []);
});

test('수집을 켠 플랫폼이 있으면 키워드나 직무가 필요하다', () => {
  assert.deepEqual(getIssues({ ...validBody, keywords: [] }), [
    {
      path: 'keywords',
      message: '수집을 켠 플랫폼이 있으면 키워드나 직무를 하나 이상 입력해주세요.',
    },
  ]);
});

test('모든 플랫폼을 끄면 조건 없이도 저장할 수 있다', () => {
  assert.deepEqual(getIssues({ ...validBody, enabledPlatforms: [], keywords: [] }), []);
});

test('신입·인턴 중 하나는 골라야 한다', () => {
  assert.deepEqual(getIssues({ ...validBody, careerTypes: [] }), [
    { path: 'careerTypes', message: '신입·인턴 중 하나 이상 선택해주세요.' },
  ]);
});

test('키워드는 최대 20개까지 받는다', () => {
  const keywords = Array.from({ length: 21 }, (_, index) => `키워드${index}`);

  assert.deepEqual(getIssues({ ...validBody, keywords }), [
    { path: 'keywords', message: '키워드는 최대 20개까지 입력할 수 있어요.' },
  ]);
});
