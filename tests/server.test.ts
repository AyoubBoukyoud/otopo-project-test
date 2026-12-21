import { mkdtempSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { request as httpRequest } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const staticDir = mkdtempSync(join(tmpdir(), 'otopo-static-'))
writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>Home</title>')
process.env.STATIC_DIR = staticDir
process.env.LEAD_DB_PATH = ':memory:'

const { createAppServer } = await import('../server/index.js')

const validLead = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  company: '',
  service: 'Product UX',
  budget: '€5–15k',
  message: 'We need a new website for our growing software company.',
  website: '',
}

let server: Server
let baseUrl: string

beforeAll(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  server = createAppServer()
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
})

function postLead(body: string, headers: Record<string, string> = {}) {
  return fetch(`${baseUrl}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body,
  })
}

describe('app server', () => {
  it('rejects an oversized chunked body without reading all of it', async () => {
    const status = await new Promise<number>((resolve, reject) => {
      const req = httpRequest(`${baseUrl}/api/lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' },
      })
      req.on('response', (res) => resolve(res.statusCode ?? 0))
      req.on('error', reject)
      req.write('x'.repeat(11 * 1024))
      // Never call end(): the server must answer without waiting for the rest.
    })
    expect(status).toBe(413)
  })
})

describe('POST /api/lead over HTTP', () => {
  it('accepts a JSON lead from the same origin', async () => {
    const response = await postLead(JSON.stringify(validLead), {
      Origin: baseUrl,
    })
    expect(response.status).toBe(201)
  })

  it('rejects bodies that are not JSON', async () => {
    const response = await postLead(JSON.stringify(validLead), {
      'Content-Type': 'text/plain',
    })
    expect(response.status).toBe(415)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'Unsupported media type',
    })
  })

  it('rejects requests from another origin', async () => {
    const response = await postLead(JSON.stringify(validLead), {
      Origin: 'https://attacker.example',
    })
    expect(response.status).toBe(403)
  })
})

describe('lead rate limiting', () => {
  it('returns 429 with Retry-After once a client passes the limit', async () => {
    const limited = createAppServer({ rateLimit: { max: 2, windowMs: 60_000 } })
    await new Promise<void>((resolve) => limited.listen(0, '127.0.0.1', resolve))
    const url = `http://127.0.0.1:${(limited.address() as AddressInfo).port}/api/lead`
    const send = () =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validLead),
      })

    expect((await send()).status).toBe(201)
    expect((await send()).status).toBe(201)
    const blocked = await send()
    expect(blocked.status).toBe(429)
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0)

    await new Promise((resolve) => limited.close(resolve))
  })

  it('starts a new window after it expires', async () => {
    const { createRateLimiter } = await import('../server/index.js')
    const take = createRateLimiter({ max: 1, windowMs: 1000 })
    expect(take('a', 0).allowed).toBe(true)
    expect(take('a', 500).allowed).toBe(false)
    expect(take('b', 500).allowed).toBe(true)
    expect(take('a', 1000).allowed).toBe(true)
  })
})

describe('static files', () => {
  it('serves the home page', async () => {
    const response = await fetch(baseUrl)
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('<title>Home</title>')
  })

  it('sends a strict Content-Security-Policy', async () => {
    const policy = (await fetch(baseUrl)).headers.get('content-security-policy')
    expect(policy).toContain("default-src 'self'")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(policy).not.toContain('unsafe-inline')
  })

  it('sends matching framing and opener protections', async () => {
    const headers = (await fetch(baseUrl)).headers
    expect(headers.get('x-frame-options')).toBe('DENY')
    expect(headers.get('cross-origin-opener-policy')).toBe('same-origin')
  })

  it('returns a real 404 for unknown pages and files', async () => {
    const page = await fetch(`${baseUrl}/does-not-exist`)
    expect(page.status).toBe(404)
    expect(await page.text()).toContain('Page not found')
    expect((await fetch(`${baseUrl}/missing.js`)).status).toBe(404)
  })

  it('blocks path traversal', async () => {
    const response = await fetch(`${baseUrl}/%2e%2e/%2e%2e/etc/passwd`)
    expect([403, 404]).toContain(response.status)
  })
})
