'use client';

import { useEffect, useState } from 'react';

import { Button, Card, CardContent, Input, toast } from '@chup/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, ImagePlus, X } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import {
  type AdminCompanyDetailType,
  COMPANY_CATEGORIES,
  COMPANY_CATEGORY_META,
  getCompanyLogoSrc,
  useGetAdminCompanies,
} from '@/entities/company';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';
import FormField from '@/shared/ui/FormField';

import { getCompanyLogoChange } from '../model/companyLogoChange';
import {
  CompanyLogoSaveError,
  getCompanyLogoErrorMessage,
  getCompanySaveErrorMessage,
  isCompanyNameConflict,
} from '../model/companySaveError';
import { getCompanyFormValues } from '../model/getCompanyFormValues';
import {
  COMPANY_INTRODUCTION_MAX_LENGTH,
  COMPANY_LOGO_ACCEPT,
  type CompanyRegistrationReqType,
  createCompanyRegistrationSchema,
  validateCompanyLogo,
} from '../model/schema';
import { usePatchCompany } from '../model/usePatchCompany';
import { usePostCompany } from '../model/usePostCompany';

interface CompanyRegistrationFormProps {
  // 수정할 기업 상세. 없으면 새 기업 등록
  company?: AdminCompanyDetailType;
  onClose: () => void;
  // 기업은 등록됐지만 로고 저장이 실패했을 때. 다시 등록하면 중복 기업명이 되므로 수정 화면으로 보낸다
  onCreatedWithoutLogo: (companyId: number) => void;
}

const CompanyRegistrationForm = ({
  company,
  onClose,
  onCreatedWithoutLogo,
}: CompanyRegistrationFormProps) => {
  const [isExistingLogoRemoved, setIsExistingLogoRemoved] = useState<boolean>(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  // 불러오지 못한 로고 주소. 인증 쿠키가 실리지 않는 환경(예: Vercel 프리뷰)에서는 로고 조회가 401로 실패한다
  const [brokenLogoSrc, setBrokenLogoSrc] = useState<string | null>(null);
  const { data: companies = [] } = useGetAdminCompanies();
  const { mutate: postCompany, isPending: isPostPending } = usePostCompany();
  const { mutate: patchCompany, isPending: isPatchPending } = usePatchCompany();
  const existingNames = companies
    .filter(({ id }) => id !== company?.id)
    .map(({ name }) => name.trim());
  const {
    clearErrors,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<CompanyRegistrationReqType>({
    resolver: zodResolver(createCompanyRegistrationSchema({ existingNames })),
    defaultValues: getCompanyFormValues(company),
  });
  const type = useWatch({ control, name: 'type' });
  const introduction = useWatch({ control, name: 'introduction' }) ?? '';
  const isPending = isPostPending || isPatchPending;
  const existingLogoUrl = !isExistingLogoRemoved ? company?.logoUrl : null;
  const logoSrc = logoPreviewUrl ?? (existingLogoUrl ? getCompanyLogoSrc(existingLogoUrl) : null);
  const isLogoBroken = !!logoSrc && logoSrc === brokenLogoSrc;
  const willClearMouPeriod = !!company?.mouStart && type !== 'MOU';

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = '';
    if (!file) return;
    const errorMessage = validateCompanyLogo(file);

    if (errorMessage) {
      setError('logo', { message: errorMessage });
      return;
    }
    setValue('logo', file);
    setLogoPreviewUrl(URL.createObjectURL(file));
    clearErrors('logo');
  };

  const handleLogoRemove = () => {
    if (logoPreviewUrl) {
      setValue('logo', null);
      setLogoPreviewUrl(null);
    } else {
      setIsExistingLogoRemoved(true);
    }
    clearErrors('logo');
  };

  const handleSaveError = (error: unknown) => {
    if (error instanceof CompanyLogoSaveError) {
      const logoErrorMessage = getCompanyLogoErrorMessage(error.cause);

      if (!company) {
        toast.error(`기업은 등록됐지만 ${logoErrorMessage} 로고를 다시 등록해주세요.`);
        onCreatedWithoutLogo(error.companyId);
        return;
      }
      setError('logo', { message: `기업 정보는 저장됐지만 ${logoErrorMessage}` });
      return;
    }

    const { message } = getServerValidationError(error);

    if (isCompanyNameConflict(error)) {
      setError('name', { message: message ?? '이미 등록된 기업명입니다.' });
      return;
    }
    setError('root', { message: message ?? getCompanySaveErrorMessage(error) });
  };

  const handleSubmitForm = (body: CompanyRegistrationReqType) => {
    const logoChange = getCompanyLogoChange({
      logo: body.logo,
      hasExistingLogo: !!company?.logoUrl,
      isExistingLogoRemoved,
    });

    if (company) {
      patchCompany(
        { companyId: company.id, body, logoChange },
        { onSuccess: onClose, onError: handleSaveError },
      );
      return;
    }

    postCompany({ body, logoChange }, { onSuccess: onClose, onError: handleSaveError });
  };

  // 미리보기 주소가 바뀌거나 폼이 닫히면 이전 주소를 해제한다
  useEffect(
    () => () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    },
    [logoPreviewUrl],
  );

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
            name="name"
            render={({ field }) => (
              <FormField
                label="기업명"
                htmlFor="company-name"
                error={errors.name?.message}
                className="sm:col-span-2"
              >
                <Input
                  {...field}
                  id="company-name"
                  placeholder="예: 더모먼트"
                  aria-invalid={!!errors.name}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <FormField
                label="기업 유형"
                labelId="company-type-label"
                error={errors.type?.message}
                hint={
                  willClearMouPeriod
                    ? 'MOU가 아닌 유형으로 저장하면 등록된 협약 기간이 삭제돼요.'
                    : field.value === 'MOU' && 'MOU 기업은 협약 기간을 함께 입력해야 해요.'
                }
                className="sm:col-span-2"
              >
                <div
                  role="group"
                  aria-labelledby="company-type-label"
                  className="flex flex-wrap gap-2"
                >
                  {COMPANY_CATEGORIES.map((category) => (
                    <Button
                      key={category}
                      type="button"
                      variant={field.value === category ? 'default' : 'outline'}
                      aria-pressed={field.value === category}
                      onClick={() => field.onChange(category)}
                    >
                      {COMPANY_CATEGORY_META[category].label}
                    </Button>
                  ))}
                </div>
              </FormField>
            )}
          />
          {type === 'MOU' && (
            <>
              <Controller
                control={control}
                name="mouStart"
                render={({ field }) => (
                  <FormField
                    label="협약 체결일"
                    htmlFor="company-mou-start"
                    error={errors.mouStart?.message}
                  >
                    <Input
                      {...field}
                      id="company-mou-start"
                      type="date"
                      aria-invalid={!!errors.mouStart}
                    />
                  </FormField>
                )}
              />
              <Controller
                control={control}
                name="mouEnd"
                render={({ field }) => (
                  <FormField
                    label="협약 만료일"
                    htmlFor="company-mou-end"
                    error={errors.mouEnd?.message}
                  >
                    <Input
                      {...field}
                      id="company-mou-end"
                      type="date"
                      aria-invalid={!!errors.mouEnd}
                    />
                  </FormField>
                )}
              />
            </>
          )}
          <Controller
            control={control}
            name="homepageUrl"
            render={({ field }) => (
              <FormField
                label="홈페이지 (선택)"
                htmlFor="company-homepage"
                error={errors.homepageUrl?.message}
                className="sm:col-span-2"
              >
                <Input
                  {...field}
                  id="company-homepage"
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  aria-invalid={!!errors.homepageUrl}
                />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="introduction"
            render={({ field }) => (
              <FormField
                label="소개 (선택)"
                htmlFor="company-introduction"
                className="sm:col-span-2"
              >
                <textarea
                  {...field}
                  id="company-introduction"
                  placeholder="기업이 하는 일과 주요 서비스를 입력하세요."
                  aria-invalid={!!errors.introduction}
                  className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive [field-sizing:content] min-h-32 w-full resize-none rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3"
                />
                <div className="flex justify-between gap-2 text-sm">
                  <p className="text-destructive">{errors.introduction?.message}</p>
                  <p className="text-muted-foreground shrink-0 tabular-nums">
                    {introduction.length.toLocaleString()} /{' '}
                    {COMPANY_INTRODUCTION_MAX_LENGTH.toLocaleString()}
                  </p>
                </div>
              </FormField>
            )}
          />
          <FormField
            label="로고 (선택)"
            labelId="company-logo-label"
            error={errors.logo?.message}
            hint="PNG, JPG, WebP 이미지를 5MB 이하로 등록할 수 있어요."
            className="sm:col-span-2"
          >
            <div
              role="group"
              aria-labelledby="company-logo-label"
              className="flex items-center gap-4"
            >
              <div className="bg-secondary flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border">
                {logoSrc && !isLogoBroken ? (
                  // 로고는 API 서버가 인증 쿠키를 확인해 내려주는 이미지라 next/image 최적화를 거치지 않는다
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoSrc}
                    alt="기업 로고"
                    className="size-full object-contain"
                    onError={() => setBrokenLogoSrc(logoSrc)}
                  />
                ) : (
                  <Building2 className="text-muted-foreground size-6" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="border-input hover:bg-muted inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium">
                  <Input
                    type="file"
                    accept={COMPANY_LOGO_ACCEPT}
                    className="sr-only w-px"
                    onChange={handleLogoChange}
                  />
                  <ImagePlus className="size-4" />
                  {logoSrc ? '로고 변경' : '로고 선택'}
                </label>
                {logoSrc && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleLogoRemove}>
                    <X />
                    {logoPreviewUrl && company?.logoUrl && !isExistingLogoRemoved
                      ? '변경 취소'
                      : '로고 삭제'}
                  </Button>
                )}
              </div>
            </div>
          </FormField>
          {errors.root && (
            <p className="text-destructive text-sm sm:col-span-2">{errors.root.message}</p>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" disabled={isPending}>
              {company ? '수정' : '등록'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CompanyRegistrationForm;
