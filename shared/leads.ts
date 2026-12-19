import type { LeadPayload } from './validateLead.js'

/** Where a lead sits in the admin inbox. New leads start as `new`. */
export const leadStatuses = ['new', 'contacted', 'archived'] as const
export type LeadStatus = (typeof leadStatuses)[number]

export function isLeadStatus(value: unknown): value is LeadStatus {
  return leadStatuses.includes(value as LeadStatus)
}

/** A lead as it is stored and returned by the admin API (the honeypot is never kept). */
export type LeadRecord = Omit<LeadPayload, 'website'> & {
  id: string
  createdAt: string
  status: LeadStatus
}

export type LeadCounts = Record<LeadStatus | 'all', number>
