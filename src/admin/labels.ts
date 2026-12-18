import type { LeadStatus } from '../../shared/leads'

export const statusLabels: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  archived: 'Archived',
}
