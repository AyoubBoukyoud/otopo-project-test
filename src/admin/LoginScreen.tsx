import { useRef, useState, type FormEvent } from 'react'
import { useSite } from '../content/useSite'
import { LanguageSwitch, ThemeToggle } from '../preferences/controls'
import { signIn } from './api'
import { useAdminStrings } from './strings'

type LoginError = '' | 'missing' | 'wrong' | 'limited' | 'failed'

/** Language and theme controls for the screens that have no header. */
export function PreferenceBar() {
  return (
    <div className="fixed end-4 top-[calc(1rem+env(safe-area-inset-top))] flex gap-2">
      <LanguageSwitch />
      <ThemeToggle />
    </div>
  )
}

/** The site's logo mark with an "Admin" label, not linked to the public page. */
export function AdminMark({ compact = false }: { compact?: boolean }) {
  const site = useSite()
  const t = useAdminStrings()
  return (
    <p className="m-0 inline-flex items-center gap-2.5 font-bold tracking-[-0.03em]">
      <svg aria-hidden="true" className="size-8" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="9" className="fill-forest dark:fill-signal" />
        <path
          d="M7 22V10h4l5 7 5-7h4v12h-4v-7l-5 7-5-7v7z"
          className="fill-signal dark:fill-forest"
        />
      </svg>
      <span className={compact ? 'max-sm:sr-only' : undefined}>{site.shortName}</span>
      <span className={`font-semibold text-muted ${compact ? 'hidden sm:inline' : ''}`}>
        {t.admin}
      </span>
    </p>
  )
}

export function LoginScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState('')
  const t = useAdminStrings()
  const [error, setError] = useState<LoginError>('')
  const [submitting, setSubmitting] = useState(false)
  const errorText = {
    '': '',
    missing: t.passwordMissing,
    wrong: t.passwordWrong,
    limited: t.tooManyAttempts,
    failed: t.signInFailed,
  }[error]
  const inputRef = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!password) {
      setError('missing')
      inputRef.current?.focus()
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await signIn(password)
      onSignedIn()
    } catch (caught) {
      const status = (caught as { status?: number }).status
      setError(status === 401 ? 'wrong' : status === 429 ? 'limited' : 'failed')
      setSubmitting(false)
      inputRef.current?.select()
    }
  }

  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-20">
      <PreferenceBar />
      <form
        onSubmit={submit}
        noValidate
        aria-busy={submitting}
        className="w-full max-w-sm"
      >
        <AdminMark />
        <h1 className="mt-8 text-3xl font-semibold tracking-[-0.04em]">
          {t.loginTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.loginIntro}</p>

        <label htmlFor="password" className="mt-8 mb-2 block text-sm font-semibold">
          {t.passwordLabel}
        </label>
        <input
          ref={inputRef}
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'password-error' : undefined}
          disabled={submitting}
          className="form-control"
        />
        {error && (
          <p id="password-error" role="alert" className="mt-2 mb-0 text-sm text-error">
            {errorText}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="button-base button-solid mt-6 w-full disabled:opacity-70"
        >
          {submitting ? t.signingIn : t.signIn}
        </button>
      </form>
    </main>
  )
}
