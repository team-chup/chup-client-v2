import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './getProgramSaveErrorMessage.ts';
const { getProgramSaveErrorMessage } = await import(modulePath);

test('413 응답은 첨부파일 용량 안내를 반환한다', () => {
  assert.equal(
    getProgramSaveErrorMessage({ response: { status: 413 } }),
    '첨부파일 용량이 너무 큽니다. 파일당 20MB 이하로 첨부해주세요.',
  );
});

test('timeout은 중복 저장을 막도록 반영 여부 확인을 안내한다', () => {
  assert.match(getProgramSaveErrorMessage({ code: 'ECONNABORTED' }), /반영 여부를 확인한 뒤/);
});

test('그 외 오류는 기본 메시지를 반환한다', () => {
  assert.equal(
    getProgramSaveErrorMessage({ response: { status: 500 } }),
    '프로그램 저장에 실패했습니다.',
  );
  assert.equal(getProgramSaveErrorMessage(null), '프로그램 저장에 실패했습니다.');
});
