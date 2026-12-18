import { mkdtempSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { LeadRecord } from '../shared/leads.js'

const staticDir = mkdtempSync(join(tmpdir(), 'otopo-static-'))
writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>Home</title>')
writeFileSync(join(staticDir, 'admin.html'), '<!doctype html><title>Admin</title>')
process.env.STATIC_DIR = staticDir

const { createAppServer } = await import('../server/index.js')
const { createLeadStore } = await import('../server/leadStore.js')
const { leadsToCsv } = await import('../server/admin.js')

const PASSWORD = 'correct horse battery'
const validLead = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  company: 'Example Co.',
  service: 'Product UX',
  budget: '€5–15k',
  message: 'We need a new website for our growing software company.',
  website: '',
}

async function start(adminPassword?: string) {
  const server = createAppServer({ store: createLeadStore(':memory:'), adminPassword })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return {
    server,
    baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
  }
}

let server: Server
let baseUrl: string
let cookie = ''

function api(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  if (cookie) headers.set('Cookie', cookie)
  if (init.body) headers.set('Content-Type', 'application/json')
  return fetch(`${baseUrl}${path}`, { ...init, headers })
}

async function signIn(password = PASSWORD) {
  const response = await api('/api/admin/session', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
  const setCookie = response.headers.get('set-cookie')
  if (setCookie) cookie = setCookie.split(';')[0]
  return response
}

async function submitLead(overrides: Record<string, string> = {}) {
  const response = await fetch(`${baseUrl}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validLead, ...overrides }),
  })
  return (await response.json()) as { id: string }
}

beforeAll(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  ;({ server, baseUrl } = await start(PASSWORD))
})

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
})

describe('admin panel', () => {
  it('serves the admin page at /admin without indexing', async () => {
    const response = await fetch(`${baseUrl}/admin`)
    expect(response.status).toBe(200)
    expect(response.headers.get('x-robots-tag')).toContain('noindex')
    expect(await response.text()).toContain('<title>Admin</title>')
  })

  it('stays disabled without a strong enough password', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const password of [undefined, 'short']) {
      const app = await start(password)
      const session = await fetch(`${app.baseUrl}/api/admin/session`)
      expect(await session.json()).toMatchObject({ enabled: false })
      expect((await fetch(`${app.baseUrl}/api/admin/leads`)).status).toBe(503)
      await new Promise((resolve) => app.server.close(resolve))
    }
  })

  it('requires a session to read leads', async () => {
    const response = await fetch(`${baseUrl}/api/admin/leads`)
    expect(response.status).toBe(401)
  })

  it('rejects a wrong password', async () => {
    const response = await signIn('not the password')
    expect(response.status).toBe(401)
    expect(cookie).toBe('')
  })

  it('signs in with an HttpOnly, Strict, Secure session cookie', async () => {
    const response = await signIn()
    expect(response.status).toBe(200)
    const setCookie = response.headers.get('set-cookie') ?? ''
    expect(setCookie).toContain('HttpOnly')
    expect(setCookie).toContain('SameSite=Strict')
    expect(setCookie).toContain('Secure')
    expect(setCookie).toContain('Path=/api/admin')

    const session = await api('/api/admin/session')
    expect(await session.json()).toMatchObject({ enabled: true, authenticated: true })
  })

  it('lists leads submitted through the public form, newest first', async () => {
    const first = await submitLead({ name: 'Noor Haddad' })
    const second = await submitLead({ name: 'Tomás Lindqvist', company: 'Fjordline' })

    const response = await api('/api/admin/leads?status=new')
    const body = (await response.json()) as { leads: LeadRecord[]; counts: unknown }
    expect(response.status).toBe(200)
    expect(body.leads.map((lead) => lead.id).slice(0, 2)).toEqual([second.id, first.id])
    expect(body.leads[0]).toMatchObject({
      name: 'Tomás Lindqvist',
      email: validLead.email,
      company: 'Fjordline',
      status: 'new',
    })
    expect(body.leads[0]).not.toHaveProperty('website')

    const search = await api('/api/admin/leads?q=fjord')
    expect(((await search.json()) as { leads: LeadRecord[] }).leads).toHaveLength(1)
  })

  it('does not store honeypot submissions', async () => {
    const before = (await (await api('/api/admin/leads')).json()) as {
      counts: { all: number }
    }
    await submitLead({ website: 'https://spam.example.com' })
    const after = (await (await api('/api/admin/leads')).json()) as {
      counts: { all: number }
    }
    expect(after.counts.all).toBe(before.counts.all)
  })

  it('updates the status of a lead and validates it', async () => {
    const { id } = await submitLead()
    const update = await api(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'contacted' }),
    })
    expect(update.status).toBe(200)
    expect(await update.json()).toMatchObject({ lead: { id, status: 'contacted' } })

    const invalid = await api(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'won' }),
    })
    expect(invalid.status).toBe(422)

    const missing = await api(`/api/admin/leads/lead_${'0'.repeat(32)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'archived' }),
    })
    expect(missing.status).toBe(404)
  })

  it('deletes a lead', async () => {
    const { id } = await submitLead()
    expect((await api(`/api/admin/leads/${id}`, { method: 'DELETE' })).status).toBe(200)
    expect((await api(`/api/admin/leads/${id}`, { method: 'DELETE' })).status).toBe(404)
  })

  it('rejects writes from another origin', async () => {
    const { id } = await submitLead()
    const response = await api(`/api/admin/leads/${id}`, {
      method: 'DELETE',
      headers: { Origin: 'https://attacker.example' },
    })
    expect(response.status).toBe(403)
  })

  it('exports leads as CSV', async () => {
    const response = await api('/api/admin/leads.csv')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/csv')
    expect(response.headers.get('content-disposition')).toContain('attachment')
    const text = await response.text()
    expect(text).toContain('id,createdAt,status,name,email')
    expect(text).toContain('Noor Haddad')
  })

  it('signs out and invalidates the session', async () => {
    expect((await api('/api/admin/session', { method: 'DELETE' })).status).toBe(200)
    expect((await api('/api/admin/leads')).status).toBe(401)
    cookie = ''
  })

  it('rate limits repeated sign-in attempts', async () => {
    let last = 0
    for (let attempt = 0; attempt < 11; attempt += 1) {
      last = (await signIn('wrong password, again')).status
    }
    expect(last).toBe(429)
  })
})

describe('CSV export', () => {
  it('quotes cells and neutralises spreadsheet formulas', () => {
    const csv = leadsToCsv([
      {
        id: 'lead_1',
        createdAt: '2026-12-18T10:00:00.000Z',
        status: 'new',
        name: '=HYPERLINK("http://evil.example")',
        email: 'a@example.com',
        company: 'Say "hi", Ltd',
        service: 'Product UX',
        budget: '€5–15k',
        message: 'Line one\nline two',
      },
    ])
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.example"")"`)
    expect(csv).toContain('"Say ""hi"", Ltd"')
    expect(csv).toContain('"Line one\nline two"')
  })
})
