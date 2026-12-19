import { useRef, useState, type FormEvent } from 'react'
import { site } from '../content/site'
import { signIn } from './api'

/** The site's logo mark with an "Admin" label, not linked to the public page. */
export function AdminMark({ compact = false }: { compact?: boolean }) {
  return (
    <p className="m-0 inline-flex items-center gap-2.5 font-bold tracking-[-0.03em]">
      <svg aria-hidden="true" className="size-8" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="9" fill="#153e36" />
        <path d="M7 22V10h4l5 7 5-7h4v12h-4v-7l-5 7-5-7v7z" fill="#dcf59f" />
      </svg>
      <span className={compact ? 'max-[359px]:sr-only' : undefined}>
        {site.shortName}
      </span>
      <span className={`font-semibold text-muted ${compact ? 'hidden sm:inline' : ''}`}>
        Admin
      </span>
    </p>
  )
}

export function LoginScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!password) {
      setError('Enter the admin password.')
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
      setError(
        status === 401
          ? 'That password is not right. Try again.'
          : status === 429
            ? 'Too many attempts. Wait 15 minutes, then try again.'
            : 'Could not sign in. Check your connection and try again.',
      )
      setSubmitting(false)
      inputRef.current?.select()
    }
  }

  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-10">
      <form
        onSubmit={submit}
        noValidate
        aria-busy={submitting}
        className="w-full max-w-sm"
      >
        <AdminMark />
        <h1 className="mt-8 text-3xl font-semibold tracking-[-0.04em]">Lead inbox</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Messages sent through the contact form land here.
        </p>

        <label htmlFor="password" className="mt-8 mb-2 block text-sm font-semibold">
          Admin password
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
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="button-base mt-6 w-full bg-ink text-white hover:bg-forest-light disabled:opacity-70"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
