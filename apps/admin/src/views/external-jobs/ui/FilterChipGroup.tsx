import { Button, cn } from '@chup/ui';

interface FilterChipOptionType<T extends string> {
  value: T;
  label: string;
}

interface FilterChipGroupProps<T extends string> {
  label: string;
  options: FilterChipOptionType<T>[];
  value?: T;
  onChange: (value?: T) => void;
  // 선택지별 결과 개수. undefined는 전체
  countOf: (value?: T) => number;
}

const FilterChipGroup = <T extends string>({
  label,
  options,
  value,
  onChange,
  countOf,
}: FilterChipGroupProps<T>) => (
  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
    <span className="text-muted-foreground w-16 shrink-0 text-sm">{label}</span>
    {[{ value: undefined, label: '전체' }, ...options].map((option) => {
      const isSelected = value === option.value;

      return (
        <Button
          key={option.value ?? 'ALL'}
          size="sm"
          variant={isSelected ? 'default' : 'outline'}
          aria-pressed={isSelected}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          <span
            className={cn(
              'text-xs tabular-nums',
              isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground',
            )}
          >
            {countOf(option.value)}
          </span>
        </Button>
      );
    })}
  </div>
);

export default FilterChipGroup;
