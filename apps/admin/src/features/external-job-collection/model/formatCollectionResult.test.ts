import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './formatCollectionResult.ts';
const { formatCollectionResult } = await import(modulePath);

test('수집 결과를 신규·갱신·실패 건수로 보여준다', () => {
  assert.equal(
    formatCollectionResult({ newCount: 3, updatedCount: 12, failedCount: 0 }),
    '신규 3건 · 갱신 12건 · 실패 0건',
  );
});
