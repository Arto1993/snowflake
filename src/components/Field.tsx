import { useId, type ComponentProps } from 'react';

type Props = ComponentProps<'input'> & {
  label: string;
  hint?: string;
  /** The id of an error message about this field, shown elsewhere in the form. */
  errorId?: string;
};

export function Field({ label, hint, errorId, ...input }: Props) {
  const id = useId();
  const described = [hint && `${id}-hint`, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <input id={id} className="field" aria-describedby={described} aria-invalid={errorId ? true : undefined} {...input} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
