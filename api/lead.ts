import { randomUUID } from 'node:crypto'
import { validateLead, type LeadPayload } from '../shared/validateLead.js'

type LeadRequest = {
  method?: string
  body?: unknown
}

type LeadResponse = {
  setHeader: (name: string, value: string) => unknown
  status: (code: number) => LeadResponse
  json: (body: unknown) => unknown
}

export type LeadHandlerOptions = {
  /** Persists an accepted lead. If it throws, the visitor gets a 500 and can retry. */
  saveLead?: (lead: Omit<LeadPayload, 'website'> & { id: string }) => void
}

const MAX_BODY_BYTES = 10 * 1024

function responseId() {
  return `lead_${randomUUID().replaceAll('-', '')}`
}

export default async function handler(
  request: LeadRequest,
  response: LeadResponse,
  { saveLead }: LeadHandlerOptions = {},
) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    let body: unknown = request.body
    const serialized =
      typeof body === 'string' || Buffer.isBuffer(body)
        ? body
        : (JSON.stringify(body ?? '') ?? '')
    const bodySize = Buffer.byteLength(serialized)

    if (bodySize > MAX_BODY_BYTES) {
      return response.status(413).json({ ok: false, error: 'Payload too large' })
    }

    if (typeof body === 'string' || Buffer.isBuffer(body)) {
      try {
        body = JSON.parse(body.toString())
      } catch {
        return response.status(400).json({ ok: false, error: 'Invalid JSON' })
      }
    }

    const candidate = body !== null && typeof body === 'object' ? body : {}
    const website = (candidate as Record<string, unknown>).website
    if (typeof website === 'string' && website.trim()) {
      return response.status(201).json({ ok: true, id: responseId() })
    }

    const result = validateLead(candidate)
    if (!result.success) {
      return response.status(422).json({ ok: false, errors: result.errors })
    }

    if (result.data.email.toLowerCase() === 'slow@example.com') {
      await new Promise((resolve) => setTimeout(resolve, 3000))
    }
    if (result.data.email.toLowerCase() === 'fail@example.com') {
      throw new Error('Demonstration server failure')
    }

    const id = responseId()
    const { website: _honeypot, ...lead } = result.data
    saveLead?.({ id, ...lead })
    console.log(
      JSON.stringify({
        event: 'lead_accepted',
        id,
        service: result.data.service,
        budget: result.data.budget,
        hasCompany: Boolean(result.data.company),
        stored: Boolean(saveLead),
      }),
    )
    return response.status(201).json({ ok: true, id })
  } catch {
    return response.status(500).json({ ok: false, error: 'Something went wrong' })
  }
}

export type LeadHandler = typeof handler
