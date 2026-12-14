import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './toProgramFormData.ts';
const { toProgramFormData } = await import(modulePath);

const body = {
  title: '모의면접',
  type: 'MOCK_INTERVIEW',
  description: '1:1 모의면접',
  speaker: '',
  companyName: '더모먼트',
  place: '진로상담실',
  startAt: '2026-12-22T09:00',
  endAt: '2026-12-22T18:00',
  applyStartAt: '2026-12-14T09:00',
  applyEndAt: '2026-12-20T18:00',
  capacity: 20,
  targetGrades: [3],
  selectionType: 'REVIEW',
  attachments: [new File(['a'], 'guide.pdf'), new File(['b'], 'map.png')],
};

const readRequest = async (formData: FormData) =>
  JSON.parse(await (formData.get('request') as Blob).text());

test('JSON request 파트와 첨부파일 파트를 나눠 담는다', async () => {
  const formData = toProgramFormData(body);
  const request = await readRequest(formData);

  assert.equal((formData.get('request') as Blob).type, 'application/json');
  assert.deepEqual(
    formData.getAll('attachments').map((file: File) => file.name),
    ['guide.pdf', 'map.png'],
  );
  assert.equal('attachments' in request, false);
  assert.equal(request.capacity, 20);
  assert.deepEqual(request.targetGrades, [3]);
});

test('비어 있는 선택 입력은 null로 보낸다', async () => {
  const request = await readRequest(toProgramFormData(body));

  assert.equal(request.speaker, null);
  assert.equal(request.companyName, '더모먼트');
});

test('등록에는 retainedAttachmentIds를 넣지 않고 수정에는 빈 배열도 그대로 보낸다', async () => {
  assert.equal('retainedAttachmentIds' in (await readRequest(toProgramFormData(body))), false);
  assert.deepEqual((await readRequest(toProgramFormData(body, []))).retainedAttachmentIds, []);
  assert.deepEqual(
    (await readRequest(toProgramFormData(body, [1, 3]))).retainedAttachmentIds,
    [1, 3],
  );
});
