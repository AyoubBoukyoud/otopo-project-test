import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  emptyLead,
  validateLead,
  type LeadErrors,
  type LeadField,
  type LeadPayload,
} from '../../shared/validateLead'
import { useSite } from '../content/useSite'

type FormStatus = 'idle' | 'submitting' | 'success'
/** Which failure message to show; the text itself comes from the current language. */
type ServerError = '' | 'error' | 'timeout'

type LeadResponse = {
  ok: boolean
  errors?: LeadErrors
}

const focusOrder: Exclude<LeadField, 'website'>[] = [
  'name',
  'email',
  'company',
  'service',
  'budget',
  'message',
]

export function useLeadForm() {
  const [values, setValues] = useState<LeadPayload>({ ...emptyLead })
  const [errors, setErrors] = useState<LeadErrors>({})
  const [status, setStatus] = useState<FormStatus>('idle')
  const { contact } = useSite()
  const [serverError, setServerError] = useState<ServerError>('')
  const [announcement, setAnnouncement] = useState('')
  const attemptedSubmit = useRef(false)
  // A ref, not state: a second click can arrive before React re-renders.
  const inFlight = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (status === 'success') successHeadingRef.current?.focus()
  }, [status])

  function focusFirstError(nextErrors: LeadErrors) {
    const firstField = focusOrder.find((field) => nextErrors[field])
    setAnnouncement(contact.fieldsNeedAttention(Object.keys(nextErrors).length))
    requestAnimationFrame(() => {
      if (firstField) {
        formRef.current?.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus()
      }
    })
  }

  function updateField(field: LeadField, value: string) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setServerError('')

    if (attemptedSubmit.current) {
      const nextError = validateLead(nextValues).errors[field]
      setErrors((current) => {
        const next = { ...current }
        if (nextError) next[field] = nextError
        else delete next[field]
        return next
      })
    }
  }

  function blurField(field: LeadField) {
    const nextError = validateLead(values).errors[field]
    setErrors((current) => {
      const next = { ...current }
      if (nextError) next[field] = nextError
      else delete next[field]
      return next
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return

    attemptedSubmit.current = true
    setServerError('')
    const result = validateLead(values)
    if (!result.success) {
      setErrors(result.errors)
      focusFirstError(result.errors)
      return
    }

    setErrors({})
    setAnnouncement('')
    setStatus('submitting')
    inFlight.current = true
    const controller = new AbortController()
    let timedOut = false
    const timeout = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, 10_000)

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
        signal: controller.signal,
      })
      const body = (await response.json().catch(() => null)) as LeadResponse | null

      if (response.status === 201) {
        setStatus('success')
        return
      }

      if (response.status === 422 && body?.errors) {
        setErrors(body.errors)
        setStatus('idle')
        focusFirstError(body.errors)
        return
      }

      setServerError('error')
      setStatus('idle')
    } catch {
      setServerError(timedOut ? 'timeout' : 'error')
      setStatus('idle')
    } finally {
      window.clearTimeout(timeout)
      inFlight.current = false
    }
  }

  function reset() {
    attemptedSubmit.current = false
    setValues({ ...emptyLead })
    setErrors({})
    setServerError('')
    setAnnouncement('')
    setStatus('idle')
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus()
    })
  }

  return {
    values,
    errors,
    status,
    serverError,
    announcement,
    formRef,
    successHeadingRef,
    updateField,
    blurField,
    submit,
    reset,
  }
}
