import { describe, expect, it, vi } from 'vitest'
import handler from '../api/lead.js'
import type { LeadPayload } from '../shared/validateLead.js'

const validLead: LeadPayload = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  company: 'Example Co.',
  service: 'Website design & build',
  budget: '€15–40k',
  message: 'We need a new website for our growing software company.',
  website: '',
}

function mockResponse() {
  const response = {
    statusCode: 200,
    body: undefined as unknown,
    headers: {} as Record<string, string>,
    setHeader(name: string, value: string) {
      response.headers[name] = value
    },
    status(code: number) {
      response.statusCode = code
      return response
    },
    json(body: unknown) {
      response.body = body
      return response
    },
  }
  return response
}

async function request(method: string, body: unknown) {
  const response = mockResponse()
  await handler({ method, body }, response)
  return response
}

describe('POST /api/lead', () => {
  it('accepts a valid lead without echoing its contents', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const response = await request('POST', validLead)

    expect(response.statusCode).toBe(201)
    expect(response.body).toEqual({ ok: true, id: expect.stringMatching(/^lead_/) })
    expect(JSON.stringify(response.body)).not.toContain(validLead.message)
  })

  it('rejects non-POST methods and sends an Allow header', async () => {
    const response = await request('GET', undefined)
    expect(response.statusCode).toBe(405)
    expect(response.headers.Allow).toBe('POST')
  })

  it('rejects malformed JSON', async () => {
    const response = await request('POST', '{bad json')
    expect(response.statusCode).toBe(400)
    expect(response.body).toEqual({ ok: false, error: 'Invalid JSON' })
  })

  it('rejects payloads over 10 KB', async () => {
    const response = await request('POST', { message: 'x'.repeat(10_241) })
    expect(response.statusCode).toBe(413)
  })

  it('returns field errors for invalid input', async () => {
    const response = await request('POST', { ...validLead, email: 'wrong' })
    expect(response.statusCode).toBe(422)
    expect(response.body).toMatchObject({
      ok: false,
      errors: { email: expect.any(String) },
    })
  })

  it('quietly accepts a filled honeypot', async () => {
    const response = await request('POST', { website: 'https://spam.example.com' })
    expect(response.statusCode).toBe(201)
  })

  it('provides a demonstration failure trigger', async () => {
    const response = await request('POST', { ...validLead, email: 'fail@example.com' })
    expect(response.statusCode).toBe(500)
    expect(response.body).toEqual({ ok: false, error: 'Something went wrong' })
  })

  it('hands an accepted lead to saveLead with the response id', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const saveLead = vi.fn()
    const response = mockResponse()
    await handler({ method: 'POST', body: validLead }, response, { saveLead })

    expect(saveLead).toHaveBeenCalledOnce()
    const { website: _honeypot, ...stored } = validLead
    expect(saveLead).toHaveBeenCalledWith({
      id: (response.body as { id: string }).id,
      ...stored,
    })
  })

  it('never stores a filled honeypot', async () => {
    const saveLead = vi.fn()
    await handler(
      { method: 'POST', body: { ...validLead, website: 'https://spam.example.com' } },
      mockResponse(),
      { saveLead },
    )
    expect(saveLead).not.toHaveBeenCalled()
  })

  it('returns 500 when the lead cannot be saved', async () => {
    const response = mockResponse()
    await handler({ method: 'POST', body: validLead }, response, {
      saveLead: () => {
        throw new Error('disk full')
      },
    })
    expect(response.statusCode).toBe(500)
  })
})
