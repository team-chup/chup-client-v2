import { cn } from '@chup/ui';
import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  // 입력 요소 id. 버튼 묶음처럼 label로 연결할 요소가 없으면 labelId로 그룹과 연결한다
  htmlFor?: string;
  labelId?: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

const FormField = ({
  label,
  htmlFor,
  labelId,
  error,
  hint,
  className,
  children,
}: FormFieldProps) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    {htmlFor ? (
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
    ) : (
      <p id={labelId} className="text-sm font-medium">
        {label}
      </p>
    )}
    {children}
    {hint && !error && <p className="text-muted-foreground text-sm">{hint}</p>}
    {error && <p className="text-destructive text-sm">{error}</p>}
  </div>
);

export default FormField;
