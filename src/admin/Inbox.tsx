import { useCallback, useEffect, useRef, useState } from 'react'
import type { LeadCounts, LeadRecord } from '../../shared/leads'
import { listLeads, SignedOutError, signOut, type StatusFilter } from './api'
import { usePreferences } from '../preferences/store'
import { LanguageSwitch, ThemeToggle } from '../preferences/controls'
import { timeAgo } from './format'
import { LeadDetail } from './LeadDetail'
import { useAdminStrings, useLeadLabels, type AdminStrings } from './strings'
import { AdminMark } from './LoginScreen'

const POLL_MS = 30_000
const filters: StatusFilter[] = ['new', 'contacted', 'archived', 'all']
const emptyCounts: LeadCounts = { all: 0, new: 0, contacted: 0, archived: 0 }

type LoadState = 'loading' | 'ready' | 'error'

export function Inbox({ onSignedOut }: { onSignedOut: () => void }) {
  const t = useAdminStrings()
  const [filter, setFilter] = useState<StatusFilter>('new')
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [counts, setCounts] = useState<LeadCounts>(emptyCounts)
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [refreshing, setRefreshing] = useState(false)
  const [selected, setSelected] = useState<LeadRecord | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [, setClock] = useState(0)
  const lastTotal = useRef<number | null>(null)
  const controller = useRef<AbortController | null>(null)
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  /** True while a history entry for the open lead exists, so Back closes it. */
  const detailInHistory = useRef(false)
  const listScrollY = useRef(0)

  const handleError = useCallback(
    (error: unknown) => {
      if (error instanceof SignedOutError) onSignedOut()
      return error instanceof SignedOutError
    },
    [onSignedOut],
  )

  const load = useCallback(
    async (mode: 'initial' | 'refresh') => {
      controller.current?.abort()
      const current = new AbortController()
      controller.current = current
      if (mode === 'refresh') setRefreshing(true)
      try {
        const result = await listLeads(filter, debouncedQuery, current.signal)
        setLeads(result.leads)
        setCounts(result.counts)
        setLoadState('ready')
        const previous = lastTotal.current
        if (previous !== null && result.counts.all > previous) {
          const added = result.counts.all - previous
          setAnnouncement(t.newLeads(added))
        }
        lastTotal.current = result.counts.all
      } catch (error) {
        if (current.signal.aborted || handleError(error)) return
        // A failed background refresh keeps the list that is already on screen.
        if (mode === 'initial') setLoadState('error')
        else setAnnouncement(t.refreshFailed)
      } finally {
        if (controller.current === current) setRefreshing(false)
      }
    },
    [filter, debouncedQuery, handleError, t],
  )

  useEffect(() => {
    if (query === debouncedQuery) return
    const timer = setTimeout(() => {
      setLoadState('loading')
      setDebouncedQuery(query)
    }, 250)
    return () => clearTimeout(timer)
  }, [query, debouncedQuery])

  useEffect(() => {
    // Refetch when the filter or search changes; state is set once the request settles.
    // oxlint-disable-next-line react/set-state-in-effect
    void load('initial')
  }, [load])

  // Poll while the tab is visible, and catch up as soon as it becomes visible again.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return
      void load('refresh')
      setClock((value) => value + 1)
    }
    const timer = setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [load])

  useEffect(() => () => controller.current?.abort(), [])

  async function handleSignOut() {
    try {
      await signOut()
    } finally {
      onSignedOut()
    }
  }

  function handleChanged(lead: LeadRecord, nextCounts: LeadCounts) {
    setSelected(lead)
    setCounts(nextCounts)
    setLeads((current) =>
      filter === 'all' || filter === lead.status
        ? current.map((item) => (item.id === lead.id ? lead : item))
        : current.filter((item) => item.id !== lead.id),
    )
    setAnnouncement(t.movedTo(t.status[lead.status]))
  }

  /** On phones the list and detail swap places, so keep the list's scroll position. */
  const isSingleColumn = () => window.matchMedia('(max-width: 1023.98px)').matches

  const showList = useCallback(() => {
    setSelected(null)
    requestAnimationFrame(() => {
      if (isSingleColumn()) {
        window.scrollTo({ top: listScrollY.current, behavior: 'instant' })
      }
      listHeadingRef.current?.focus({ preventScroll: true })
    })
  }, [])

  // The phone's back gesture or button closes an open lead instead of leaving the page.
  useEffect(() => {
    const onPopState = () => {
      if (!detailInHistory.current) return
      detailInHistory.current = false
      showList()
    }
    // This page restores the list's scroll position itself.
    const previousRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', onPopState)
    return () => {
      history.scrollRestoration = previousRestoration
      window.removeEventListener('popstate', onPopState)
    }
  }, [showList])

  function openLead(lead: LeadRecord) {
    if (!selected) listScrollY.current = window.scrollY
    if (detailInHistory.current) history.replaceState({ leadId: lead.id }, '')
    else {
      history.pushState({ leadId: lead.id }, '')
      detailInHistory.current = true
    }
    setSelected(lead)
    // Wait for the detail to replace the list before jumping to its top.
    requestAnimationFrame(() => {
      // The site's smooth scrolling would animate this jump, so make it instant.
      if (isSingleColumn()) window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }

  function closeDetail() {
    // Going back through history keeps the browser's back stack in step.
    if (detailInHistory.current) history.back()
    else showList()
  }

  function handleDeleted(id: string, nextCounts: LeadCounts) {
    setCounts(nextCounts)
    lastTotal.current = nextCounts.all
    setLeads((current) => current.filter((item) => item.id !== id))
    setAnnouncement(t.deleted)
    closeDetail()
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-10 border-b border-line/70 bg-paper/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="site-container flex h-16 items-center justify-between gap-3">
          <AdminMark compact />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitch />
            <ThemeToggle />
            <a
              href="/api/admin/leads.csv"
              download
              className="button-base hidden px-4 text-muted hover:text-ink sm:inline-flex"
            >
              {t.exportCsv}
            </a>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="button-base button-secondary px-4 whitespace-nowrap"
            >
              {t.signOut}
            </button>
          </div>
        </div>
      </header>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <main className="site-container grid flex-1 content-start gap-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:py-8 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:gap-10">
        <h1 className="sr-only">{t.pageTitle}</h1>
        <section
          aria-labelledby="leads-title"
          className={selected ? 'hidden min-w-0 lg:block' : 'min-w-0'}
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="leads-title"
              ref={listHeadingRef}
              tabIndex={-1}
              className="text-3xl font-semibold tracking-[-0.04em] focus:outline-none"
            >
              {t.leads}
            </h2>
            <div className="flex items-center gap-1">
              <p className="m-0 text-sm text-muted">
                {t.newOfTotal(counts.new, counts.all)}
              </p>
              <button
                type="button"
                onClick={() => void load('refresh')}
                disabled={refreshing || loadState === 'loading'}
                className="button-base px-3 whitespace-nowrap text-ink underline decoration-line underline-offset-4 hover:decoration-ink disabled:opacity-60"
              >
                {refreshing ? t.refreshing : t.refresh}
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label={t.filterLabel}
            className="mt-5 flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-full border border-line bg-paper-deep/60 p-1"
          >
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => {
                  if (item === filter) return
                  setLoadState('loading')
                  setFilter(item)
                }}
                className={`inline-flex min-h-11 flex-auto items-center justify-center gap-1.5 rounded-full px-2.5 max-[359px]:gap-1 max-[359px]:px-1.5 whitespace-nowrap text-xs font-semibold transition-colors sm:text-sm ${
                  filter === item
                    ? 'bg-ink text-on-ink'
                    : 'text-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {t.filters[item]}
                <span
                  className={
                    filter === item ? 'text-signal dark:text-on-ink/70' : 'text-muted'
                  }
                >
                  {counts[item]}
                </span>
              </button>
            ))}
          </div>

          <label
            htmlFor="lead-search"
            className="mt-5 mb-2 block text-sm font-semibold"
          >
            {t.search}
          </label>
          <input
            id="lead-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            maxLength={100}
            enterKeyHint="search"
            autoComplete="off"
            className="form-control"
          />

          <div className="mt-5">
            <LeadList
              leads={leads}
              loadState={loadState}
              filter={filter}
              query={debouncedQuery}
              selectedId={selected?.id}
              onSelect={openLead}
              t={t}
              onRetry={() => {
                setLoadState('loading')
                void load('initial')
              }}
            />
          </div>

          <a
            href="/api/admin/leads.csv"
            download
            className="button-base button-secondary mt-6 w-full sm:hidden"
          >
            {t.exportCsv}
          </a>
        </section>

        <section
          aria-label={t.leadDetails}
          className={selected ? 'min-w-0' : 'hidden min-w-0 lg:block'}
        >
          {selected ? (
            <LeadDetail
              key={selected.id}
              lead={selected}
              onBack={closeDetail}
              onChanged={handleChanged}
              onDeleted={handleDeleted}
              onError={handleError}
            />
          ) : (
            <div className="grid min-h-[24rem] place-items-center rounded-2xl border border-dashed border-line p-8 text-center lg:sticky lg:top-24">
              <div>
                <p className="m-0 font-semibold">{t.noSelection}</p>
                <p className="mt-1 mb-0 text-sm text-muted">{t.noSelectionHint}</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

type LeadListProps = {
  leads: LeadRecord[]
  loadState: LoadState
  filter: StatusFilter
  query: string
  selectedId?: string
  onSelect: (lead: LeadRecord) => void
  onRetry: () => void
  t: AdminStrings
}

function LeadList({
  leads,
  loadState,
  filter,
  query,
  selectedId,
  onSelect,
  onRetry,
  t,
}: LeadListProps) {
  const labels = useLeadLabels()
  const { locale } = usePreferences()
  if (loadState === 'loading') {
    return (
      <ul
        aria-busy="true"
        aria-label={t.loadingLeads}
        className="grid grid-cols-[minmax(0,1fr)] gap-2"
      >
        {[0, 1, 2, 3].map((item) => (
          <li key={item} className="rounded-xl border border-line/60 bg-surface/60 p-4">
            <div className="h-4 w-2/5 animate-pulse rounded bg-paper-deep" />
            <div className="mt-3 h-3 w-4/5 animate-pulse rounded bg-paper-deep" />
            <div className="mt-2 h-3 w-3/5 animate-pulse rounded bg-paper-deep" />
          </li>
        ))}
      </ul>
    )
  }

  if (loadState === 'error') {
    return (
      <div role="alert" className="rounded-xl border border-error/30 bg-surface p-5">
        <p className="m-0 font-semibold text-error">{t.loadFailed}</p>
        <p className="mt-1 text-sm text-muted">{t.loadFailedHint}</p>
        <button
          type="button"
          onClick={onRetry}
          className="button-base button-secondary mt-4"
        >
          {t.tryAgain}
        </button>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-6">
        <p className="m-0 font-semibold">
          {query
            ? t.noMatch(query)
            : filter === 'all'
              ? t.noLeadsYet
              : t.noLeadsWithStatus(t.filters[filter])}
        </p>
        <p className="mt-1 mb-0 text-sm leading-relaxed text-muted">
          {query ? t.noMatchHint : t.emptyHint}
        </p>
      </div>
    )
  }

  return (
    <ul aria-label={t.leads} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {leads.map((lead) => {
        const isSelected = lead.id === selectedId
        const isNew = lead.status === 'new'
        return (
          <li key={lead.id}>
            <button
              type="button"
              onClick={() => onSelect(lead)}
              aria-current={isSelected ? 'true' : undefined}
              className={`block w-full rounded-xl border p-4 text-start transition-[color,background-color,border-color,transform] active:scale-[0.99] ${
                isSelected
                  ? 'border-accent bg-surface shadow-[0_12px_32px_-24px_rgba(18,43,39,0.45)]'
                  : 'border-line/60 bg-surface/60 hover:border-line hover:bg-surface'
              }`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span
                  className={`truncate ${isNew ? 'font-bold' : 'font-semibold text-ink/85'}`}
                >
                  <bdi>{lead.name}</bdi>
                </span>
                <time dateTime={lead.createdAt} className="shrink-0 text-xs text-muted">
                  {timeAgo(lead.createdAt, locale, t.justNow)}
                </time>
              </span>
              <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                {isNew && (
                  <span className="rounded-full bg-signal px-2 py-0.5 font-bold text-on-signal">
                    {t.status.new}
                  </span>
                )}
                <span className="truncate">
                  {[
                    lead.company,
                    labels.service(lead.service),
                    labels.budget(lead.budget),
                  ]
                    .filter(Boolean)
                    .join(locale === 'ar' ? '، ' : ', ')}
                </span>
              </span>
              <span
                dir="auto"
                className="mt-2 line-clamp-2 text-sm leading-snug text-muted"
              >
                {lead.message}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
