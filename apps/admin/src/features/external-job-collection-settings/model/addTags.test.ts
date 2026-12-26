import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './addTags.ts';
const { addTags } = await import(modulePath);

const options = { maxCount: 3, maxLength: 5 };

test('쉼표로 나눈 값을 앞뒤 공백을 빼고 추가한다', () => {
  assert.deepEqual(addTags(['React'], ' Vue , , 웹 ', options), { tags: ['React', 'Vue', '웹'] });
});

test('이미 있는 값은 대소문자를 무시하고 건너뛴다', () => {
  assert.deepEqual(addTags(['React'], 'react', options), { tags: ['React'] });
});

test('길이를 넘거나 개수를 넘는 값은 빼고 이유를 알려준다', () => {
  assert.deepEqual(addTags(['A', 'B'], 'TypeScript, C, D', options), {
    tags: ['A', 'B', 'C'],
    error: '5자 이하로 입력해주세요. 최대 3개까지 입력할 수 있어요.',
  });
});
