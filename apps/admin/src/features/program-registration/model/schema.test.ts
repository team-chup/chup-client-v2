import assert from 'node:assert/strict';
import test from 'node:test';

const modulePath = './schema.ts';
const { createProgramRegistrationSchema } = await import(modulePath);

const validBody = {
  title: '현직 프론트엔드 개발자 특강',
  type: 'LECTURE',
  description: '프론트엔드 실무 이야기를 듣는 특강입니다.',
  speaker: '',
  relatedCompany: '',
  location: '본관 시청각실',
  startAt: '2026-12-21T14:00',
  applicationStartAt: '2026-12-14T09:00',
  applicationEndAt: '2026-12-20T18:00',
  capacity: 30,
  targetGrades: [2, 3],
  selectionType: 'FIRST_COME',
  attachments: [],
};

const getIssues = (body: object, options?: object) => {
  const result = createProgramRegistrationSchema(options).safeParse(body);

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
  const paths = getIssues({ ...validBody, title: ' ', type: '', location: '' }).map(
    ({ path }: { path: string }) => path,
  );

  assert.deepEqual(paths.sort(), ['location', 'title', 'type']);
});

test('수정에서는 서버의 선택 항목인 유형·소개·장소를 비워둘 수 있다', () => {
  const emptyDetails = { ...validBody, type: '', description: '', location: '' };

  assert.deepEqual(getIssues(emptyDetails, { isEditMode: true }), []);
  assert.deepEqual(
    getIssues({ ...emptyDetails, title: '' }, { isEditMode: true }).map(
      ({ path }: { path: string }) => path,
    ),
    ['title'],
  );
});

test('대상 학년은 비워두면 전체 학년으로 통과한다', () => {
  assert.deepEqual(getIssues({ ...validBody, targetGrades: [] }), []);
});

test('유형은 등록 폼에 없는 자유 문자열도 받되 50자를 넘을 수 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, type: '진로 캠프' }), []);
  assert.deepEqual(getIssues({ ...validBody, type: 'a'.repeat(51) }), [
    { path: 'type', message: '유형은 50자 이하여야 합니다.' },
  ]);
});

test('텍스트 길이 제한은 서버와 같다', () => {
  assert.deepEqual(getIssues({ ...validBody, description: 'a'.repeat(4000) }), []);
  assert.equal(getIssues({ ...validBody, description: 'a'.repeat(4001) })[0]?.path, 'description');
  assert.deepEqual(getIssues({ ...validBody, location: 'a'.repeat(200) }), []);
  assert.equal(getIssues({ ...validBody, location: 'a'.repeat(201) })[0]?.path, 'location');
  assert.equal(
    getIssues({ ...validBody, relatedCompany: 'a'.repeat(101) })[0]?.path,
    'relatedCompany',
  );
});

test('정원이 비어 있으면(NaN) 입력 안내를 낸다', () => {
  assert.deepEqual(getIssues({ ...validBody, capacity: Number.NaN }), [
    { path: 'capacity', message: '정원을 입력해주세요.' },
  ]);
});

test('정원은 이미 확정된 인원보다 작게 설정할 수 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, capacity: 10 }, { enrolledCount: 12 }), [
    { path: 'capacity', message: '이미 확정된 인원(12명)보다 적게 설정할 수 없습니다.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, capacity: 12 }, { enrolledCount: 12 }), []);
});

test('신청 기간은 둘 다 비워둘 수 있지만 하나만 입력할 수는 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, applicationStartAt: '', applicationEndAt: '' }), []);
  assert.deepEqual(getIssues({ ...validBody, applicationEndAt: '' }), [
    { path: 'applicationEndAt', message: '신청 시작·마감 일시는 함께 입력해주세요.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, applicationStartAt: '' }), [
    { path: 'applicationStartAt', message: '신청 시작·마감 일시는 함께 입력해주세요.' },
  ]);
});

test('이미 등록된 신청 기간은 수정에서 비울 수 없다', () => {
  assert.deepEqual(
    getIssues(
      { ...validBody, applicationStartAt: '', applicationEndAt: '' },
      { requiresApplicationPeriod: true },
    ),
    [{ path: 'applicationStartAt', message: '등록된 신청 기간은 비울 수 없습니다.' }],
  );
  assert.deepEqual(getIssues(validBody, { requiresApplicationPeriod: true }), []);
});

test('신청 마감은 신청 시작보다 늦고 진행 일시보다 늦을 수 없다', () => {
  assert.deepEqual(getIssues({ ...validBody, applicationEndAt: '2026-12-14T09:00' }), [
    {
      path: 'applicationEndAt',
      message: '신청 마감 일시는 신청 시작 일시보다 늦어야 합니다.',
    },
  ]);
  assert.deepEqual(getIssues({ ...validBody, applicationEndAt: '2026-12-21T15:00' }), [
    { path: 'applicationEndAt', message: '신청 마감 일시는 진행 일시보다 늦을 수 없습니다.' },
  ]);
  assert.deepEqual(getIssues({ ...validBody, applicationEndAt: '2026-12-21T14:00' }), []);
});

test('진행 일시를 비우면 신청 기간이 아닌 진행 일시 오류만 낸다', () => {
  assert.deepEqual(getIssues({ ...validBody, startAt: '' }), [
    { path: 'startAt', message: '진행 일시를 선택해주세요.' },
  ]);
});

test('첨부파일은 5개까지 등록할 수 있다', () => {
  const files = Array.from({ length: 6 }, (_, index) => new File(['a'], `file-${index}.pdf`));

  assert.equal(getIssues({ ...validBody, attachments: files })[0]?.path, 'attachments');
  assert.deepEqual(getIssues({ ...validBody, attachments: files.slice(0, 5) }), []);
});
