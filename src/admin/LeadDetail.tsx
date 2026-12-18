import { useEffect, useRef, useState } from 'react'
import {
  leadStatuses,
  type LeadCounts,
  type LeadRecord,
  type LeadStatus,
} from '../../shared/leads'
import { site } from '../content/site'
import { deleteLead, updateStatus } from './api'
import { formatDate } from './format'
import { statusLabels } from './labels'

const moveLabels: Record<LeadStatus, string> = {
  new: 'Mark as new',
  contacted: 'Mark contacted',
  archived: 'Archive',
}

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
  const [error, setError] = useState('')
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
      if (!onError(caught)) setError('Could not update this lead. Try again.')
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
      if (!onError(caught)) setError('Could not delete this lead. Try again.')
      setBusy(null)
      setConfirmingDelete(false)
    }
  }

  const replySubject = encodeURIComponent(`Your enquiry to ${site.name}`)
  const replyHref = `mailto:${lead.email}?subject=${replySubject}`

  return (
    <article
      aria-labelledby="lead-name"
      aria-busy={busy !== null}
      className="rounded-2xl border border-line/80 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(18,43,39,0.35)] md:p-8 lg:sticky lg:top-24"
    >
      <button
        type="button"
        onClick={onBack}
        className="button-base -ml-3 mb-4 px-3 text-muted hover:text-ink lg:hidden"
      >
        Back to leads
      </button>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            lead.status === 'new'
              ? 'bg-signal text-ink'
              : 'border border-line text-muted'
          }`}
        >
          {statusLabels[lead.status]}
        </span>
        <span>
          Received <time dateTime={lead.createdAt}>{formatDate(lead.createdAt)}</time>
        </span>
      </div>

      <h2
        id="lead-name"
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.04em] break-words focus:outline-none"
      >
        {lead.name}
      </h2>
      <p className="mt-1 mb-0 text-muted">
        <a
          href={replyHref}
          className="font-semibold break-all text-ink underline decoration-forest/40 underline-offset-4 hover:decoration-forest"
        >
          {lead.email}
        </a>
        {lead.company && <span className="break-words">, {lead.company}</span>}
      </p>

      <dl className="mt-6 grid gap-4 border-t border-line/70 pt-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold text-muted">Service</dt>
          <dd className="mt-1 ml-0 font-semibold">{lead.service}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted">Budget</dt>
          <dd className="mt-1 ml-0 font-semibold">{lead.budget}</dd>
        </div>
      </dl>

      <h3 className="mt-6 text-xs font-semibold text-muted">Message</h3>
      <p className="mt-2 mb-0 max-w-[65ch] leading-relaxed break-words whitespace-pre-wrap">
        {lead.message}
      </p>

      {error && (
        <p role="alert" className="mt-6 mb-0 text-sm text-error">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-2 border-t border-line/70 pt-6">
        <a href={replyHref} className="button-base button-primary">
          Reply by email
        </a>
        {leadStatuses
          .filter((status) => status !== lead.status)
          .map((status) => (
            <button
              key={status}
              type="button"
              disabled={busy !== null}
              onClick={() => void move(status)}
              className="button-base button-secondary disabled:opacity-60"
            >
              {busy === status ? 'Saving…' : moveLabels[status]}
            </button>
          ))}
      </div>

      <div className="mt-6">
        {confirmingDelete ? (
          <div
            role="group"
            aria-label="Confirm delete"
            className="flex flex-wrap items-center gap-2"
          >
            <p className="m-0 mr-2 text-sm">Delete this lead for good?</p>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void remove()}
              className="button-base bg-error text-white hover:bg-error/90 disabled:opacity-60"
            >
              {busy === 'delete' ? 'Deleting…' : 'Delete'}
            </button>
            <button
              ref={cancelDeleteRef}
              type="button"
              disabled={busy !== null}
              onClick={() => setConfirmingDelete(false)}
              className="button-base button-secondary"
            >
              Keep it
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => setConfirmingDelete(true)}
            className="button-base -ml-3 px-3 text-error hover:bg-error/5"
          >
            Delete lead
          </button>
        )}
      </div>
    </article>
  )
}
