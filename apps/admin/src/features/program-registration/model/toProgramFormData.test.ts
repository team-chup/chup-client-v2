import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './toProgramFormData.ts';
const { toProgramFormData } = await import(modulePath);

const body = {
  title: '모의면접',
  type: 'MOCK_INTERVIEW',
  description: '1:1 모의면접',
  speaker: '',
  relatedCompany: '더모먼트',
  location: '진로상담실',
  startAt: '2026-12-22T09:00',
  applicationStartAt: '2026-12-14T09:00',
  applicationEndAt: '2026-12-20T18:00',
  capacity: 20,
  targetGrades: [3],
  selectionType: 'REVIEW',
  attachments: [new File(['a'], 'guide.pdf'), new File(['b'], 'map.png')],
};

const readProgram = async (formData: FormData) =>
  JSON.parse(await (formData.get('program') as Blob).text());

test('JSON program 파트와 attachments 파트를 나눠 담는다', async () => {
  const formData = toProgramFormData(body);
  const program = await readProgram(formData);

  assert.equal((formData.get('program') as Blob).type, 'application/json');
  assert.equal(formData.has('request'), false);
  assert.deepEqual(
    formData.getAll('attachments').map((file: File) => file.name),
    ['guide.pdf', 'map.png'],
  );
  assert.deepEqual(program, {
    title: '모의면접',
    type: 'MOCK_INTERVIEW',
    description: '1:1 모의면접',
    speaker: '',
    relatedCompany: '더모먼트',
    location: '진로상담실',
    startAt: '2026-12-22T09:00',
    applicationStartAt: '2026-12-14T09:00',
    applicationEndAt: '2026-12-20T18:00',
    capacity: 20,
    targetGrades: [3],
    selectionType: 'REVIEW',
  });
});

test('비운 선택 텍스트는 수정 시 값을 지우도록 빈 문자열 그대로 보낸다', async () => {
  const program = await readProgram(
    toProgramFormData({ ...body, relatedCompany: '' }, { removeAttachmentIds: [] }),
  );

  assert.equal(program.speaker, '');
  assert.equal(program.relatedCompany, '');
});

test('비운 신청 기간은 null로, 비운 대상 학년은 빈 배열(전체 학년)로 보낸다', async () => {
  const program = await readProgram(
    toProgramFormData({ ...body, applicationStartAt: '', applicationEndAt: '', targetGrades: [] }),
  );

  assert.equal(program.applicationStartAt, null);
  assert.equal(program.applicationEndAt, null);
  assert.deepEqual(program.targetGrades, []);
});

test('수정 요청은 삭제할 첨부파일 id를 보내고 선발 방식은 보내지 않는다', async () => {
  const created = await readProgram(toProgramFormData(body));
  const modified = await readProgram(toProgramFormData(body, { removeAttachmentIds: [1, 3] }));

  assert.equal('removeAttachmentIds' in created, false);
  assert.deepEqual(modified.removeAttachmentIds, [1, 3]);
  assert.equal('selectionType' in modified, false);
  assert.deepEqual(
    (await readProgram(toProgramFormData(body, { removeAttachmentIds: [] }))).removeAttachmentIds,
    [],
  );
});
