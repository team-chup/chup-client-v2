'use client';

import { useState } from 'react';

import {
  Badge,
  Button,
  Card,
  CardContent,
  cn,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@chup/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import {
  type AdminProgramDetailType,
  PROGRAM_CATEGORIES,
  PROGRAM_CATEGORY_META,
  PROGRAM_GRADES,
  PROGRAM_SELECTION_META,
  PROGRAM_SELECTIONS,
  type ProgramAttachmentType,
  type ProgramCategoryType,
  type ProgramGradeType,
} from '@/entities/program';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';
import AttachmentItem from '@/shared/ui/AttachmentItem';
import FormField from '@/shared/ui/FormField';

import { getProgramFormValues } from '../model/getProgramFormValues';
import { getProgramSaveErrorMessage } from '../model/getProgramSaveErrorMessage';
import {
  addProgramAttachments,
  getProgramAttachmentKey,
  validateProgramAttachment,
} from '../model/programAttachment';
import {
  createProgramRegistrationSchema,
  PROGRAM_ATTACHMENT_MAX_COUNT,
  PROGRAM_DESCRIPTION_MAX_LENGTH,
  type ProgramRegistrationReqType,
  ProgramRegistrationSchema,
} from '../model/schema';
import { usePatchProgram } from '../model/usePatchProgram';
import { usePostProgram } from '../model/usePostProgram';

const isFormField = (field: string): field is keyof ProgramRegistrationReqType =>
  field in ProgramRegistrationSchema.shape;

const isProgramCategory = (type: string): type is ProgramCategoryType =>
  Object.hasOwn(PROGRAM_CATEGORY_META, type);

// 서버의 유형은 자유 문자열이라 알려진 코드만 이름으로 바꾸고 나머지는 원문을 보여준다
const getTypeLabel = (type: string) =>
  isProgramCategory(type) ? PROGRAM_CATEGORY_META[type].label : type;

interface ProgramRegistrationFormProps {
  // 수정할 프로그램 상세. 없으면 새 프로그램 등록
  program?: AdminProgramDetailType;
  onClose: () => void;
}

const ProgramRegistrationForm = ({ program, onClose }: ProgramRegistrationFormProps) => {
  const [retainedAttachments, setRetainedAttachments] = useState<ProgramAttachmentType[]>(
    program?.attachments ?? [],
  );
  const { mutate: postProgram, isPending: isPostPending } = usePostProgram();
  const { mutate: patchProgram, isPending: isPatchPending } = usePatchProgram();
  const {
    clearErrors,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ProgramRegistrationReqType>({
    resolver: zodResolver(
      createProgramRegistrationSchema({
        isEditMode: !!program,
        enrolledCount: program?.enrolledCount,
        requiresApplicationPeriod: !!program?.applicationStartAt,
      }),
    ),
    defaultValues: getProgramFormValues(program),
  });
  const description = useWatch({ control, name: 'description' }) ?? '';
  const targetGrades = useWatch({ control, name: 'targetGrades' }) ?? [];
  const attachments = useWatch({ control, name: 'attachments' }) ?? [];
  const attachmentCount = retainedAttachments.length + attachments.length;
  const isAttachmentFull = attachmentCount >= PROGRAM_ATTACHMENT_MAX_COUNT;
  const isPending = isPostPending || isPatchPending;
  // 등록 폼에 없는 기존 유형도 수정 중에 지워지지 않도록 선택지에 남긴다
  const typeOptions: string[] =
    program?.type && !isProgramCategory(program.type)
      ? [...PROGRAM_CATEGORIES, program.type]
      : PROGRAM_CATEGORIES;

  const setServerError = (error: unknown) => {
    const { fieldErrors, message } = getServerValidationError(error);

    Object.entries(fieldErrors).forEach(([field, fieldMessage]) => {
      if (isFormField(field)) setError(field, { message: fieldMessage });
    });
    setError('root', { message: message ?? getProgramSaveErrorMessage(error) });
  };

  const handleGradeToggle = (grade: ProgramGradeType) =>
    setValue(
      'targetGrades',
      targetGrades.includes(grade)
        ? targetGrades.filter((currentGrade) => currentGrade !== grade)
        : [...targetGrades, grade].sort((a, b) => a - b),
      { shouldValidate: true },
    );

  const handleAttachmentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const availableCount = PROGRAM_ATTACHMENT_MAX_COUNT - retainedAttachments.length;
    // accept는 선택 창의 힌트일 뿐이라 형식·크기를 업로드 전에 직접 검사한다
    const fileErrorMessage = files.map(validateProgramAttachment).find(Boolean);
    const validFiles = files.filter((file) => !validateProgramAttachment(file));

    const { attachments: nextAttachments, excludedCount } = addProgramAttachments(
      attachments,
      validFiles,
      availableCount,
    );
    const excludedMessage =
      excludedCount > 0 &&
      `첨부파일은 최대 ${PROGRAM_ATTACHMENT_MAX_COUNT}개까지 등록할 수 있어 ${excludedCount}개 파일은 제외되었습니다.`;
    const errorMessage = [fileErrorMessage, excludedMessage].filter(Boolean).join(' ');

    // 선택분은 남은 개수만큼 잘라 넣어 개수 검증이 필요 없고, 검증하면 아래 오류가 지워진다
    setValue('attachments', nextAttachments);
    if (errorMessage) setError('attachments', { message: errorMessage });
    else clearErrors('attachments');
    event.target.value = '';
  };

  const handleSubmitForm = (body: ProgramRegistrationReqType) => {
    if (program) {
      patchProgram(
        {
          programId: program.id,
          body,
          removeAttachmentIds: program.attachments
            .filter(({ id }) => !retainedAttachments.some((attachment) => attachment.id === id))
            .map(({ id }) => id),
        },
        { onSuccess: onClose, onError: setServerError },
      );
      return;
    }

    postProgram(body, { onSuccess: onClose, onError: setServerError });
  };

  return (
    <Card>
      <CardContent>
        <form
          noValidate
          className="grid gap-5 sm:grid-cols-2"
          onSubmit={handleSubmit(handleSubmitForm)}
        >
          <Controller
            control={control}
            name="title"
            render={({ field }) => (
              <FormField
                label="제목"
                htmlFor="program-title"
                error={errors.title?.message}
                className="sm:col-span-2"
              >
                <Input
                  {...field}
                  id="program-title"
                  placeholder="예: 현직 프론트엔드 개발자 특강"
                  aria-invalid={!!errors.title}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <FormField
                label={program ? '유형 (선택)' : '유형'}
                htmlFor="program-type"
                error={errors.type?.message}
              >
                <Select value={field.value || null} onValueChange={field.onChange}>
                  <SelectTrigger id="program-type" className="w-full" aria-invalid={!!errors.type}>
                    <SelectValue placeholder="유형 선택">
                      {(value: string | null) => (value ? getTypeLabel(value) : '유형 선택')}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent side="bottom" align="start" alignItemWithTrigger={false}>
                    {typeOptions.map((type) => (
                      <SelectItem key={type} value={type}>
                        {getTypeLabel(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="location"
            render={({ field }) => (
              <FormField
                label={program ? '장소 (선택)' : '장소'}
                htmlFor="program-location"
                error={errors.location?.message}
              >
                <Input
                  {...field}
                  id="program-location"
                  placeholder="예: 본관 시청각실"
                  aria-invalid={!!errors.location}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <FormField
                label={program ? '소개 (선택)' : '소개'}
                htmlFor="program-description"
                className="sm:col-span-2"
              >
                <textarea
                  {...field}
                  id="program-description"
                  placeholder="프로그램 내용과 준비물 등을 입력하세요."
                  aria-invalid={!!errors.description}
                  className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive [field-sizing:content] min-h-32 w-full resize-none rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3"
                />
                <div className="flex justify-between gap-2 text-sm">
                  <p className="text-destructive">{errors.description?.message}</p>
                  <p className="text-muted-foreground shrink-0 tabular-nums">
                    {description.length.toLocaleString()} /{' '}
                    {PROGRAM_DESCRIPTION_MAX_LENGTH.toLocaleString()}
                  </p>
                </div>
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="speaker"
            render={({ field }) => (
              <FormField
                label="연사 (선택)"
                htmlFor="program-speaker"
                error={errors.speaker?.message}
              >
                <Input
                  {...field}
                  id="program-speaker"
                  placeholder="예: 홍길동 (프론트엔드 개발자)"
                  aria-invalid={!!errors.speaker}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="relatedCompany"
            render={({ field }) => (
              <FormField
                label="관련 기업 (선택)"
                htmlFor="program-company"
                error={errors.relatedCompany?.message}
              >
                <Input
                  {...field}
                  id="program-company"
                  placeholder="예: 더모먼트"
                  aria-invalid={!!errors.relatedCompany}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="startAt"
            render={({ field }) => (
              <FormField label="진행 일시" htmlFor="program-start" error={errors.startAt?.message}>
                <Input
                  {...field}
                  id="program-start"
                  type="datetime-local"
                  aria-invalid={!!errors.startAt}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="capacity"
            render={({ field }) => (
              <FormField
                label="정원"
                htmlFor="program-capacity"
                error={errors.capacity?.message}
                hint={program && `현재 확정된 인원은 ${program.enrolledCount}명이에요.`}
              >
                <Input
                  ref={field.ref}
                  name={field.name}
                  id="program-capacity"
                  type="number"
                  inputMode="numeric"
                  min={Math.max(1, program?.enrolledCount ?? 0)}
                  placeholder="예: 30"
                  value={Number.isNaN(field.value) ? '' : field.value}
                  onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.capacity}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="applicationStartAt"
            render={({ field }) => (
              <FormField
                label={program?.applicationStartAt ? '신청 시작' : '신청 시작 (선택)'}
                htmlFor="program-apply-start"
                error={errors.applicationStartAt?.message}
                hint={
                  program?.applicationStartAt
                    ? '등록된 신청 기간은 바꿀 수 있지만 비울 수는 없어요.'
                    : '비워두면 진행 일시 전까지 언제든 신청할 수 있어요.'
                }
              >
                <Input
                  {...field}
                  id="program-apply-start"
                  type="datetime-local"
                  aria-invalid={!!errors.applicationStartAt}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="applicationEndAt"
            render={({ field }) => (
              <FormField
                label={program?.applicationEndAt ? '신청 마감' : '신청 마감 (선택)'}
                htmlFor="program-apply-end"
                error={errors.applicationEndAt?.message}
              >
                <Input
                  {...field}
                  id="program-apply-end"
                  type="datetime-local"
                  aria-invalid={!!errors.applicationEndAt}
                />
              </FormField>
            )}
          />
          <FormField
            label="대상 학년"
            labelId="program-grades-label"
            error={errors.targetGrades?.message}
            hint={targetGrades.length === 0 && '선택하지 않으면 전체 학년이 대상이에요.'}
          >
            <div role="group" aria-labelledby="program-grades-label" className="flex gap-2">
              {PROGRAM_GRADES.map((grade) => (
                <Button
                  key={grade}
                  type="button"
                  variant={targetGrades.includes(grade) ? 'default' : 'outline'}
                  aria-pressed={targetGrades.includes(grade)}
                  onClick={() => handleGradeToggle(grade)}
                >
                  {grade}학년
                </Button>
              ))}
            </div>
          </FormField>
          <Controller
            control={control}
            name="selectionType"
            render={({ field }) => (
              <FormField
                label="선발 방식"
                labelId="program-selection-label"
                error={errors.selectionType?.message}
                hint={
                  program
                    ? '등록한 뒤에는 선발 방식을 바꿀 수 없어요.'
                    : field.value && PROGRAM_SELECTION_META[field.value].description
                }
                className="sm:col-span-2"
              >
                <div
                  role="group"
                  aria-labelledby="program-selection-label"
                  className="flex flex-wrap gap-2"
                >
                  {PROGRAM_SELECTIONS.map((selection) => (
                    <Button
                      key={selection}
                      type="button"
                      variant={field.value === selection ? 'default' : 'outline'}
                      aria-pressed={field.value === selection}
                      disabled={!!program}
                      onClick={() => field.onChange(selection)}
                    >
                      {PROGRAM_SELECTION_META[selection].label}
                    </Button>
                  ))}
                </div>
              </FormField>
            )}
          />
          <div className="flex flex-col gap-3 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">첨부파일</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  최대 {PROGRAM_ATTACHMENT_MAX_COUNT}개까지 등록할 수 있어요.
                </p>
              </div>
              <Badge variant="secondary">
                {attachmentCount}/{PROGRAM_ATTACHMENT_MAX_COUNT}
              </Badge>
            </div>
            {attachmentCount > 0 && (
              <div className="flex flex-col gap-2">
                {retainedAttachments.map((attachment) => (
                  <AttachmentItem
                    key={attachment.id}
                    fileName={attachment.fileName}
                    label="기존"
                    onRemove={() =>
                      setRetainedAttachments((currentAttachments) =>
                        currentAttachments.filter(({ id }) => id !== attachment.id),
                      )
                    }
                  />
                ))}
                {attachments.map((attachment) => (
                  <AttachmentItem
                    key={getProgramAttachmentKey(attachment)}
                    fileName={attachment.name}
                    label="새 파일"
                    onRemove={() =>
                      setValue(
                        'attachments',
                        attachments.filter((currentAttachment) => currentAttachment !== attachment),
                        { shouldValidate: true },
                      )
                    }
                  />
                ))}
              </div>
            )}
            <label
              className={cn(
                'border-input inline-flex h-8 w-fit items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium',
                isAttachmentFull
                  ? 'cursor-not-allowed opacity-50'
                  : 'hover:bg-muted cursor-pointer',
              )}
            >
              <Input
                type="file"
                multiple
                accept="application/pdf,.hwp,.hwpx,image/*"
                disabled={isAttachmentFull}
                className="sr-only w-px"
                onChange={handleAttachmentChange}
              />
              <Plus className="size-4" />
              파일 선택
            </label>
            {errors.attachments && (
              <p className="text-destructive text-sm">{errors.attachments.message}</p>
            )}
          </div>
          {errors.root && (
            <p className="text-destructive text-sm sm:col-span-2">{errors.root.message}</p>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" disabled={isPending}>
              {program ? '수정' : '등록'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ProgramRegistrationForm;
