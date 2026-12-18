type LeadResponse = {
  status: (code: number) => LeadResponse
  json: (body: unknown) => unknown
}

// Placeholder so the deploy pipeline works end to end; real validation comes later.
export default function handler(_request: unknown, response: LeadResponse) {
  return response.status(201).json({ ok: true, id: 'lead_stub' })
}
