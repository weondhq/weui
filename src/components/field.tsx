'use client';
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react';
import { cx } from './cx.js';

const FieldContext = createContext<{ id: string; describedBy?: string; isInvalid: boolean; isRequired: boolean } | null>(null);

/** Connects a control with the label, the hint and the error of the field around it. */
export function useField<T extends { id?: string; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: ComponentProps<'input'>['aria-invalid'] }>(props: T): T {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    required: props.required ?? (field.isRequired || undefined),
    'aria-describedby': [props['aria-describedby'], field.describedBy].filter(Boolean).join(' ') || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field.isInvalid || undefined),
  };
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The name of the control. */
  label: ReactNode;
  /** One control, such as `Input`, `Textarea` or `Select`. */
  children: ReactNode;
  /** What helps before typing. */
  hint?: ReactNode;
  /** What went wrong and how to fix it. Marks the control as invalid. */
  error?: ReactNode;
  /** Says "Optional" next to the label. @default false */
  isOptional?: boolean;
  /** Makes the control required. @default false */
  isRequired?: boolean;
}

/** A label, a control, and what there is to say about it. */
export function Field({ label, children, hint, error, isOptional = false, isRequired = false, className, ...props }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx('wui-field', className)} {...props}>
      <label htmlFor={id}>
        {label}
        {isOptional && <span>Optional</span>}
      </label>
      <FieldContext value={{ id, describedBy, isInvalid: Boolean(error), isRequired }}>{children}</FieldContext>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      {error && <p id={`${id}-error`} className="wui-field-error" role="alert">{error}</p>}
    </div>
  );
}
