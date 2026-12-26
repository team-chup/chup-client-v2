'use client';

import { Button, Card, CardContent, Checkbox } from '@chup/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import {
  EXTERNAL_JOB_CAREER_META,
  EXTERNAL_JOB_CAREERS,
  EXTERNAL_JOB_COLLECTION_CYCLE_META,
  EXTERNAL_JOB_COLLECTION_CYCLES,
  EXTERNAL_PLATFORM_META,
  EXTERNAL_PLATFORMS,
  type ExternalJobCollectionSettingsType,
} from '@/entities/external-job';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';

import {
  COLLECTION_TAG_MAX_COUNT,
  type ExternalJobCollectionSettingsReqType,
  ExternalJobCollectionSettingsSchema,
} from '../model/schema';
import { usePutExternalJobCollectionSettings } from '../model/usePutExternalJobCollectionSettings';
import TagInput from './TagInput';

interface ExternalJobCollectionSettingsFormProps {
  settings: ExternalJobCollectionSettingsType;
}

// 고정 순서로 정렬해 같은 선택이면 요청 값도 같게 한다
const toggleItem = <T extends string>(items: T[], item: T, order: T[]) =>
  items.includes(item)
    ? items.filter((currentItem) => currentItem !== item)
    : order.filter((orderedItem) => orderedItem === item || items.includes(orderedItem));

const ExternalJobCollectionSettingsForm = ({
  settings,
}: ExternalJobCollectionSettingsFormProps) => {
  const { mutate: putSettings, isPending } = usePutExternalJobCollectionSettings();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    trigger,
    formState: { errors, isDirty },
  } = useForm<ExternalJobCollectionSettingsReqType>({
    resolver: zodResolver(ExternalJobCollectionSettingsSchema),
    defaultValues: settings,
  });

  // 키워드·직무 필수 오류는 keywords에 붙는데, RHF는 바뀐 필드의 오류만 다시 계산하므로
  // 직무나 켠 플랫폼이 바뀌면 키워드 오류도 함께 다시 확인한다
  const revalidateKeywords = () => {
    if (errors.keywords) trigger('keywords');
  };

  const handleSubmitForm = (body: ExternalJobCollectionSettingsReqType) =>
    putSettings(body, {
      // 저장한 값을 새 기준으로 삼아 저장 버튼을 다시 비활성화한다
      onSuccess: () => reset(body),
      onError: (error) =>
        setError('root', {
          message: getServerValidationError(error).message ?? '수집 설정을 저장하지 못했습니다.',
        }),
    });

  return (
    <Card>
      <CardContent>
        <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit(handleSubmitForm)}>
          <Controller
            control={control}
            name="enabledPlatforms"
            render={({ field }) => (
              <section className="flex flex-col gap-2" aria-labelledby="collection-platform-label">
                <h2 id="collection-platform-label" className="text-sm font-medium">
                  수집 플랫폼
                </h2>
                <div className="grid gap-2 sm:grid-cols-3">
                  {EXTERNAL_PLATFORMS.map((platform) => (
                    <label
                      key={platform}
                      className="hover:bg-muted flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium"
                    >
                      {EXTERNAL_PLATFORM_META[platform].label}
                      <Checkbox
                        checked={field.value.includes(platform)}
                        onCheckedChange={() => {
                          field.onChange(toggleItem(field.value, platform, EXTERNAL_PLATFORMS));
                          revalidateKeywords();
                        }}
                      />
                    </label>
                  ))}
                </div>
                <p className="text-muted-foreground text-sm">
                  {field.value.length === 0
                    ? '모든 플랫폼을 끄면 자동 수집이 멈춰요.'
                    : '켠 플랫폼에서 아래 조건에 맞는 공고를 수집해요.'}
                </p>
              </section>
            )}
          />
          <Controller
            control={control}
            name="keywords"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="collection-keywords" className="text-sm font-medium">
                  키워드
                </label>
                <TagInput
                  id="collection-keywords"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="예: 프론트엔드, 백엔드 — Enter나 쉼표로 추가"
                  error={errors.keywords?.message}
                />
              </div>
            )}
          />
          <Controller
            control={control}
            name="positions"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="collection-positions" className="text-sm font-medium">
                  직무 (선택)
                </label>
                <TagInput
                  id="collection-positions"
                  value={field.value}
                  onChange={(tags) => {
                    field.onChange(tags);
                    revalidateKeywords();
                  }}
                  placeholder="예: 웹 개발, 임베디드"
                  error={errors.positions?.message}
                />
              </div>
            )}
          />
          <Controller
            control={control}
            name="regions"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="collection-regions" className="text-sm font-medium">
                  지역 (선택)
                </label>
                <TagInput
                  id="collection-regions"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="예: 광주, 서울"
                  error={errors.regions?.message}
                />
                {!errors.regions && (
                  <p className="text-muted-foreground text-sm">
                    비워두면 지역과 관계없이 수집해요. 항목마다 최대 {COLLECTION_TAG_MAX_COUNT}
                    개까지 입력할 수 있어요.
                  </p>
                )}
              </div>
            )}
          />
          <Controller
            control={control}
            name="careerTypes"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <p id="collection-career-label" className="text-sm font-medium">
                  경력 구분
                </p>
                <div role="group" aria-labelledby="collection-career-label" className="flex gap-2">
                  {EXTERNAL_JOB_CAREERS.map((career) => (
                    <Button
                      key={career}
                      type="button"
                      variant={field.value.includes(career) ? 'default' : 'outline'}
                      aria-pressed={field.value.includes(career)}
                      onClick={() =>
                        field.onChange(toggleItem(field.value, career, EXTERNAL_JOB_CAREERS))
                      }
                    >
                      {EXTERNAL_JOB_CAREER_META[career].label}
                    </Button>
                  ))}
                </div>
                {errors.careerTypes && (
                  <p className="text-destructive text-sm">{errors.careerTypes.message}</p>
                )}
              </div>
            )}
          />
          <Controller
            control={control}
            name="cycle"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <p id="collection-cycle-label" className="text-sm font-medium">
                  수집 주기
                </p>
                <div
                  role="group"
                  aria-labelledby="collection-cycle-label"
                  className="flex flex-wrap gap-2"
                >
                  {EXTERNAL_JOB_COLLECTION_CYCLES.map((cycle) => (
                    <Button
                      key={cycle}
                      type="button"
                      variant={field.value === cycle ? 'default' : 'outline'}
                      aria-pressed={field.value === cycle}
                      onClick={() => field.onChange(cycle)}
                    >
                      {EXTERNAL_JOB_COLLECTION_CYCLE_META[cycle].label}
                    </Button>
                  ))}
                </div>
                {errors.cycle && <p className="text-destructive text-sm">{errors.cycle.message}</p>}
              </div>
            )}
          />
          {errors.root && <p className="text-destructive text-sm">{errors.root.message}</p>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || isPending}
              onClick={() => reset()}
            >
              되돌리기
            </Button>
            <Button type="submit" disabled={!isDirty || isPending}>
              저장
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ExternalJobCollectionSettingsForm;
