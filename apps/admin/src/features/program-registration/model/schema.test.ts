import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './schema.ts';
const { createProgramRegistrationSchema } = await import(modulePath);

const validBody = {
  title: '현직 프론트엔드 개발자 특강',
  type: 'LECTURE',
  description: '프론트엔드 실무 이야기를 듣는 특강입니다.',
  speaker: '',
  companyName: '',
  place: '본관 시청각실',
  startAt: '2026-12-21T14:00',
  endAt: '2026-12-21T16:00',
  applyStartAt: '2026-12-14T09:00',
  applyEndAt: '2026-12-20T18:00',
  capacity: 30,
  targetGrades: [2, 3],
  selectionType: 'FIRST_COME',
  attachments: [],
};

const getIssues = (body: object, confirmedCount?: number) => {
  const result = createProgramRegistrationSchema(confirmedCount).safeParse(body);

  return result.success
    ? []
    : result.error.issues.map(({ path, message }: { path: string[]; message: string }) => ({
        path: path.join('.'),
        message,
      }));
};

test('필수 항목을 모두 채우면 통과하고 연사·관련 기업은 비워둘 수 있다', () => {
  assert.deepEqual(getIssues(validBody), []);
});

test('필수 항목이 비어 있으면 항목별 오류를 낸다', () => {
  const paths = getIssues({ ...validBody, title: ' ', place: '', targetGrades: [] }).map(
    ({ path }: { path: string }) => path,
  );

  assert.deepEqual(paths.sort(), ['place', 'targetGrades', 'title']);
});

test('정원이 비어 있으면(NaN) 입력 안내를 낸다', () => {
  assert.deepEqual(getIssues({ ...validBody, capacity: Number.NaN }), [
    { path: 'capacity', message: '정원을 입력해주세요.' },
  ]);
});

test('정원은 이미 확정된 인원보다 작게 설정할 수 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, capacity: 10 }, 12), [
    { path: 'capacity', message: '이미 확정된 인원(12명)보다 적게 설정할 수 없습니다.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, capacity: 12 }, 12), []);
});

test('진행 종료는 시작보다 늦어야 한다', () => {
  assert.deepEqual(getIssues({ ...validBody, endAt: '2026-12-21T14:00' }), [
    { path: 'endAt', message: '진행 종료 일시는 시작 일시보다 늦어야 합니다.' },
  ]);
});

test('신청 마감은 신청 시작보다 늦고 진행 시작보다 늦을 수 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, applyEndAt: '2026-12-14T09:00' }), [
    { path: 'applyEndAt', message: '신청 마감 일시는 신청 시작 일시보다 늦어야 합니다.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, applyEndAt: '2026-12-21T15:00' }), [
    { path: 'applyEndAt', message: '신청 마감 일시는 진행 시작 일시보다 늦을 수 없습니다.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, applyEndAt: '2026-12-21T14:00' }), []);
});

test('첨부파일은 5개까지 등록할 수 있다', () => {
  const files = Array.from({ length: 6 }, (_, index) => new File(['a'], `file-${index}.pdf`));

  assert.equal(getIssues({ ...validBody, attachments: files })[0]?.path, 'attachments');
  assert.deepEqual(getIssues({ ...validBody, attachments: files.slice(0, 5) }), []);
});
