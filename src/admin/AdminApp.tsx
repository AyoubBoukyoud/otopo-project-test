import { useCallback, useEffect, useState } from 'react'
import { getSession } from './api'
import { Inbox } from './Inbox'
import { AdminMark, LoginScreen, PreferenceBar } from './LoginScreen'
import { useAdminStrings } from './strings'

type SessionState = 'checking' | 'unreachable' | 'disabled' | 'signed-out' | 'signed-in'

export function AdminApp() {
  const [session, setSession] = useState<SessionState>('checking')
  const t = useAdminStrings()

  useEffect(() => {
    document.title = `${t.pageTitle} - Morrowline Studio`
  }, [t])

  const check = useCallback(async () => {
    try {
      const result = await getSession()
      if (!result.enabled) setSession('disabled')
      else setSession(result.authenticated ? 'signed-in' : 'signed-out')
    } catch {
      setSession('unreachable')
    }
  }, [])

  useEffect(() => {
    // Fetching the session on mount; state is only set after the request settles.
    // oxlint-disable-next-line react/set-state-in-effect
    void check()
  }, [check])

  if (session === 'signed-in')
    return <Inbox onSignedOut={() => setSession('signed-out')} />
  if (session === 'signed-out')
    return <LoginScreen onSignedIn={() => setSession('signed-in')} />

  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-20">
      <PreferenceBar />
      <div className="w-full max-w-sm">
        <AdminMark />
        {session === 'checking' && (
          <p role="status" className="mt-8 text-sm text-muted">
            {t.checking}
          </p>
        )}
        {session === 'disabled' && (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">
              {t.disabledTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t.disabledBody('ADMIN_PASSWORD')}
            </p>
          </>
        )}
        {session === 'unreachable' && (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">
              {t.unreachableTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t.unreachableBody}
            </p>
            <button
              type="button"
              onClick={() => {
                setSession('checking')
                void check()
              }}
              className="button-base button-secondary mt-6"
            >
              {t.tryAgain}
            </button>
          </>
        )}
      </div>
    </main>
  )
}
