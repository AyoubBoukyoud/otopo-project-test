import type { ReactNode } from 'react'

type FormFieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: (props: { describedBy?: string }) => ReactNode
}

export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  children,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
        {required && (
          <span className="ml-1.5 text-xs font-normal text-muted">(required)</span>
        )}
      </label>
      {children({ describedBy })}
      {hint && (
        <p id={hintId} className="mt-2 mb-0 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className="mt-2 mb-0 flex items-start gap-1.5 text-sm text-error"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="mt-0.5 size-4 shrink-0"
            fill="none"
          >
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" />
            <path d="M8 4.5v4M8 11.5v.1" stroke="currentColor" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
