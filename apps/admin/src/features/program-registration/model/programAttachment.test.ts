import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './programAttachment.ts';
const { addProgramAttachments, PROGRAM_ATTACHMENT_MAX_SIZE, validateProgramAttachment } =
  await import(modulePath);

const createFile = (name: string, type: string, size = 1) =>
  new File([new Uint8Array(size)], name, { type });

test('PDF·HWP·HWPX·이미지 첨부파일은 통과한다', () => {
  assert.equal(validateProgramAttachment(createFile('안내.pdf', 'application/pdf')), null);
  assert.equal(validateProgramAttachment(createFile('안내.HWP', '')), null);
  assert.equal(validateProgramAttachment(createFile('안내.hwpx', '')), null);
  assert.equal(validateProgramAttachment(createFile('포스터.png', 'image/png')), null);
});

test('허용하지 않는 형식은 거절한다', () => {
  assert.equal(
    validateProgramAttachment(createFile('setup.exe', 'application/octet-stream')),
    'setup.exe: PDF, HWP, HWPX, 이미지 파일만 첨부할 수 있습니다.',
  );
});

test('빈 파일과 20MB를 넘는 파일은 거절한다', () => {
  assert.equal(
    validateProgramAttachment(createFile('빈파일.pdf', 'application/pdf', 0)),
    '빈파일.pdf: 빈 파일은 첨부할 수 없습니다.',
  );
  assert.equal(
    validateProgramAttachment(
      createFile('큰파일.pdf', 'application/pdf', PROGRAM_ATTACHMENT_MAX_SIZE + 1),
    ),
    '큰파일.pdf: 파일 크기는 20MB를 초과할 수 없습니다.',
  );
  assert.equal(
    validateProgramAttachment(
      createFile('딱맞는파일.pdf', 'application/pdf', PROGRAM_ATTACHMENT_MAX_SIZE),
    ),
    null,
  );
});

test('남은 개수를 넘는 파일은 빼고 빠진 개수를 알려준다', () => {
  const files = ['a.pdf', 'b.pdf', 'c.pdf'].map((name) => createFile(name, 'application/pdf'));

  assert.deepEqual(addProgramAttachments([], files, 2), {
    attachments: files.slice(0, 2),
    excludedCount: 1,
  });
  assert.deepEqual(addProgramAttachments(files.slice(0, 1), files.slice(1), 3), {
    attachments: files,
    excludedCount: 0,
  });
});

test('이미 고른 파일을 다시 고르면 한 번만 담고 제외 개수에 넣지 않는다', () => {
  const createSameFile = () =>
    new File(['a'], '안내.pdf', { type: 'application/pdf', lastModified: 1 });
  const otherFile = new File(['ab'], '안내.pdf', { type: 'application/pdf', lastModified: 1 });
  const { attachments, excludedCount } = addProgramAttachments(
    [createSameFile()],
    [createSameFile(), otherFile],
    2,
  );

  assert.deepEqual(
    attachments.map(({ size }: File) => size),
    [1, 2],
  );
  assert.equal(excludedCount, 0);
});
