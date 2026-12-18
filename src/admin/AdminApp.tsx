import { useCallback, useEffect, useState } from 'react'
import { getSession } from './api'
import { Inbox } from './Inbox'
import { AdminMark, LoginScreen } from './LoginScreen'

type SessionState = 'checking' | 'unreachable' | 'disabled' | 'signed-out' | 'signed-in'

export function AdminApp() {
  const [session, setSession] = useState<SessionState>('checking')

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
    <main className="grid min-h-[100dvh] place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <AdminMark />
        {session === 'checking' && (
          <p role="status" className="mt-8 text-sm text-muted">
            Checking your session…
          </p>
        )}
        {session === 'disabled' && (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">
              The lead inbox is switched off
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Set <code className="font-semibold text-ink">ADMIN_PASSWORD</code> (12
              characters or more) on the server and restart it to turn it on.
            </p>
          </>
        )}
        {session === 'unreachable' && (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">
              Can’t reach the server
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Check that the app server is running, then try again.
            </p>
            <button
              type="button"
              onClick={() => {
                setSession('checking')
                void check()
              }}
              className="button-base button-secondary mt-6"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </main>
  )
}
