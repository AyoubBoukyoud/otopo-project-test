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

const { createAppServer } = await import('../server/index.js')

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
