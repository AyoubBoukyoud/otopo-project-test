import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useSite } from '../content/useSite'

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
  const { ui } = useSite()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
        {required && (
          <span className="ms-1.5 text-xs font-normal text-muted">{ui.required}</span>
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
          <WarningCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
