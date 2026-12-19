import { useEffect, useRef, useState } from 'react'
import {
  leadStatuses,
  type LeadCounts,
  type LeadRecord,
  type LeadStatus,
} from '../../shared/leads'
import { usePreferences } from '../preferences/store'
import { deleteLead, updateStatus } from './api'
import { formatDate } from './format'
import { useAdminStrings, useLeadLabels } from './strings'

type DetailError = '' | 'update' | 'delete'

type LeadDetailProps = {
  lead: LeadRecord
  onBack: () => void
  onChanged: (lead: LeadRecord, counts: LeadCounts) => void
  onDeleted: (id: string, counts: LeadCounts) => void
  /** Returns true when the error was a signed-out session that the parent handled. */
  onError: (error: unknown) => boolean
}

export function LeadDetail({
  lead,
  onBack,
  onChanged,
  onDeleted,
  onError,
}: LeadDetailProps) {
  const [busy, setBusy] = useState<LeadStatus | 'delete' | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState<DetailError>('')
  const t = useAdminStrings()
  const labels = useLeadLabels()
  const { locale } = usePreferences()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cancelDeleteRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (confirmingDelete) cancelDeleteRef.current?.focus()
  }, [confirmingDelete])

  async function move(status: LeadStatus) {
    setBusy(status)
    setError('')
    try {
      const result = await updateStatus(lead.id, status)
      onChanged(result.lead, result.counts)
    } catch (caught) {
      if (!onError(caught)) setError('update')
    } finally {
      setBusy(null)
    }
  }

  async function remove() {
    setBusy('delete')
    setError('')
    try {
      const result = await deleteLead(lead.id)
      onDeleted(lead.id, result.counts)
    } catch (caught) {
      if (!onError(caught)) setError('delete')
      setBusy(null)
      setConfirmingDelete(false)
    }
  }

  const replySubject = encodeURIComponent(t.replySubject(labels.studio))
  const replyHref = `mailto:${lead.email}?subject=${replySubject}`

  return (
    <article
      aria-labelledby="lead-name"
      aria-busy={busy !== null}
      className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-line/80 lg:bg-surface lg:p-8 lg:shadow-[0_24px_70px_-35px_rgba(18,43,39,0.35)]"
    >
      <button
        type="button"
        onClick={onBack}
        className="button-base -ms-3 mb-3 gap-1.5 px-3 text-muted hover:text-ink lg:hidden"
      >
        <span aria-hidden="true" className="rtl:-scale-x-100">
          &larr;
        </span>
        {t.allLeads}
      </button>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            lead.status === 'new'
              ? 'bg-signal text-on-signal'
              : 'border border-line text-muted'
          }`}
        >
          {t.status[lead.status]}
        </span>
        <span>
          {t.received}{' '}
          <time dateTime={lead.createdAt}>{formatDate(lead.createdAt, locale)}</time>
        </span>
      </div>

      <h2
        id="lead-name"
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-[1.75rem] leading-tight font-semibold tracking-[-0.04em] break-words focus:outline-none sm:text-3xl"
      >
        <bdi>{lead.name}</bdi>
      </h2>
      <p className="mt-1 mb-0 text-muted">
        <a
          href={replyHref}
          className="font-semibold break-all text-ink underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          <bdi>{lead.email}</bdi>
        </a>
        {lead.company && (
          <span className="break-words">
            , <bdi>{lead.company}</bdi>
          </span>
        )}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line/70 pt-5">
        <div>
          <dt className="text-xs font-semibold text-muted">{t.service}</dt>
          <dd className="ms-0 mt-1 font-semibold">{labels.service(lead.service)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted">{t.budget}</dt>
          <dd className="ms-0 mt-1 font-semibold">{labels.budget(lead.budget)}</dd>
        </div>
      </dl>

      <h3 className="mt-6 text-xs font-semibold text-muted">{t.message}</h3>
      <p
        dir="auto"
        className="mt-2 mb-0 max-w-[65ch] leading-relaxed break-words whitespace-pre-wrap"
      >
        {lead.message}
      </p>

      {error && (
        <p role="alert" className="mt-6 mb-0 text-sm text-error">
          {error === 'update' ? t.updateFailed : t.deleteFailed}
        </p>
      )}

      <div className="sticky bottom-0 z-[5] -mx-4 mt-8 grid grid-cols-2 gap-2 border-t border-line/70 bg-paper/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:-mx-8 md:px-8 lg:static lg:mx-0 lg:flex lg:flex-wrap lg:bg-transparent lg:px-0 lg:pt-6 lg:pb-0 lg:backdrop-blur-none">
        <a href={replyHref} className="button-base button-primary col-span-2">
          {t.reply}
        </a>
        {leadStatuses
          .filter((status) => status !== lead.status)
          .map((status) => (
            <button
              key={status}
              type="button"
              disabled={busy !== null}
              onClick={() => void move(status)}
              className="button-base button-secondary bg-surface whitespace-nowrap disabled:opacity-60 lg:bg-transparent"
            >
              {busy === status ? t.saving : t.moveTo[status]}
            </button>
          ))}
      </div>

      <div className="mt-6">
        {confirmingDelete ? (
          <div
            role="group"
            aria-label={t.confirmDeleteLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <p className="m-0 me-2 text-sm">{t.confirmDelete}</p>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void remove()}
              className="button-base bg-error text-surface hover:bg-error/90 disabled:opacity-60"
            >
              {busy === 'delete' ? t.deleting : t.delete}
            </button>
            <button
              ref={cancelDeleteRef}
              type="button"
              disabled={busy !== null}
              onClick={() => setConfirmingDelete(false)}
              className="button-base button-secondary"
            >
              {t.keep}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => setConfirmingDelete(true)}
            className="button-base -ms-3 px-3 text-error hover:bg-error/5"
          >
            {t.deleteLead}
          </button>
        )}
      </div>
    </article>
  )
}
