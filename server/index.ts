import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import leadHandler from '../api/lead.js'
import { createAdminHandler } from './admin.js'
import { createLeadStore, type LeadStore } from './leadStore.js'

const MAX_BODY_BYTES = 10 * 1024
const staticDirectory = resolve(
  process.env.STATIC_DIR ?? fileURLToPath(new URL('../dist', import.meta.url)),
)
const mimeTypes: Record<string, string> = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
}

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

function setSecurityHeaders(response: ServerResponse) {
  response.setHeader('Content-Security-Policy', contentSecurityPolicy)
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.setHeader('X-Frame-Options', 'DENY')
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
}

function sendJson(response: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body)
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Content-Length', Buffer.byteLength(payload))
  response.end(payload)
}

async function readBody(request: IncomingMessage, limit = MAX_BODY_BYTES) {
  const contentLength = Number(request.headers['content-length'] ?? 0)
  if (contentLength > limit) {
    request.resume()
    return null
  }

  const chunks: Buffer[] = []
  let size = 0

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    // Stop reading as soon as the limit is passed instead of draining the upload.
    if (size > limit) return null
    chunks.push(buffer)
  }

  return Buffer.concat(chunks)
}

type RateLimitOptions = { max: number; windowMs: number }

const defaultRateLimit: RateLimitOptions = { max: 5, windowMs: 60_000 }
const loginRateLimit: RateLimitOptions = { max: 10, windowMs: 15 * 60_000 }

/** Fixed-window limiter kept in memory: enough for a single container. */
export function createRateLimiter({ max, windowMs }: RateLimitOptions) {
  const hits = new Map<string, { count: number; resetAt: number }>()

  return function take(key: string, now = Date.now()) {
    if (hits.size > 10_000) {
      for (const [entryKey, entry] of hits)
        if (entry.resetAt <= now) hits.delete(entryKey)
    }
    const entry = hits.get(key)
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      return { allowed: true, retryAfterSeconds: 0 }
    }
    entry.count += 1
    return {
      allowed: entry.count <= max,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    }
  }
}

function clientAddress(request: IncomingMessage, trustProxy: boolean) {
  const forwarded = request.headers['x-forwarded-for']
  if (trustProxy && typeof forwarded === 'string' && forwarded.trim()) {
    // Caddy appends the real client address last; earlier entries are client-supplied.
    return forwarded.split(',').at(-1)!.trim()
  }
  return request.socket.remoteAddress ?? 'unknown'
}

function isJsonRequest(request: IncomingMessage) {
  const contentType = request.headers['content-type'] ?? ''
  return contentType.split(';')[0].trim().toLowerCase() === 'application/json'
}

function isCrossOrigin(request: IncomingMessage) {
  const origin = request.headers.origin
  if (!origin) return false
  try {
    return new URL(origin).host !== request.headers.host
  } catch {
    return true
  }
}

async function handleLead(
  request: IncomingMessage,
  response: ServerResponse,
  takeRateLimit: ReturnType<typeof createRateLimiter>,
  trustProxy: boolean,
  store: LeadStore,
) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'POST') {
    const limit = takeRateLimit(clientAddress(request, trustProxy))
    if (!limit.allowed) {
      request.resume()
      response.setHeader('Retry-After', String(limit.retryAfterSeconds))
      sendJson(response, 429, { ok: false, error: 'Too many requests' })
      return
    }
    // Requiring JSON forces a CORS preflight, so other sites cannot post leads
    // through their visitors' browsers with a "simple" text/plain request.
    if (isCrossOrigin(request)) {
      request.resume()
      sendJson(response, 403, { ok: false, error: 'Forbidden' })
      return
    }
    if (!isJsonRequest(request)) {
      request.resume()
      sendJson(response, 415, { ok: false, error: 'Unsupported media type' })
      return
    }
  }

  const body = await readBody(request)

  if (body === null) {
    // Close the connection so the client cannot keep streaming the rest of the body.
    response.setHeader('Connection', 'close')
    response.once('finish', () => request.destroy())
    sendJson(response, 413, { ok: false, error: 'Payload too large' })
    return
  }

  const adapter = {
    setHeader(name: string, value: string) {
      response.setHeader(name, value)
    },
    status(code: number) {
      response.statusCode = code
      return adapter
    },
    json(payload: unknown) {
      sendJson(response, response.statusCode, payload)
    },
  }

  await leadHandler({ method: request.method, body }, adapter, {
    saveLead: (lead) => {
      store.insert(lead)
    },
  })
}

const notFoundPage = `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#f7f7fb" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="/privacy.css" />
    <script src="/prefs.js"></script>
    <title>Page not found — Morrowline Studio</title>
  </head>
  <body>
    <div class="container">
      <header class="header">
        <a class="brand" href="/" aria-label="Morrowline Studio home">
          <svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#5145cd"/><path d="M14 44V20h7l11 14 11-14h7v24h-8V31L32 44 22 31v13z" fill="#e4e1ff"/></svg>
          <span>Morrowline</span>
        </a>
      </header>
      <main>
        <p class="eyebrow">Error 404</p>
        <h1>Page not found</h1>
        <p class="intro">This address does not lead to a page. The home page has everything you need.</p>
        <p><a href="/">Return to the home page</a></p>
      </main>
    </div>
  </body>
</html>
`

function sendNotFound(request: IncomingMessage, response: ServerResponse) {
  response.statusCode = 404
  response.setHeader('Cache-Control', 'no-cache')
  if (extname(new URL(request.url ?? '/', 'http://localhost').pathname)) {
    sendJson(response, 404, { ok: false, error: 'Not found' })
    return
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Content-Length', Buffer.byteLength(notFoundPage))
  response.end(request.method === 'HEAD' ? undefined : notFoundPage)
}

async function serveStatic(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD')
    sendJson(response, 405, { ok: false, error: 'Method not allowed' })
    return
  }

  let pathname: string
  try {
    pathname = decodeURIComponent(
      new URL(request.url ?? '/', 'http://localhost').pathname,
    )
  } catch {
    sendJson(response, 400, { ok: false, error: 'Invalid URL' })
    return
  }

  // The admin panel is a second Vite entry; serve it at /admin without the .html.
  const isAdminPage = /^\/admin\/?$/.test(pathname)
  const requestedPath =
    pathname === '/' ? '/index.html' : isAdminPage ? '/admin.html' : pathname
  let filePath = resolve(staticDirectory, `.${requestedPath}`)
  if (
    filePath !== staticDirectory &&
    !filePath.startsWith(`${staticDirectory}${sep}`)
  ) {
    sendJson(response, 403, { ok: false, error: 'Forbidden' })
    return
  }

  let fileStat
  try {
    fileStat = await stat(filePath)
    if (fileStat.isDirectory()) {
      filePath = resolve(filePath, 'index.html')
      fileStat = await stat(filePath)
    }
  } catch {
    // One-page site: there are no client-side routes, so unknown paths are real 404s.
    sendNotFound(request, response)
    return
  }

  response.statusCode = 200
  if (isAdminPage || pathname === '/admin.html') {
    response.setHeader('X-Robots-Tag', 'noindex, nofollow')
  }
  response.setHeader(
    'Content-Type',
    mimeTypes[extname(filePath)] ?? 'application/octet-stream',
  )
  response.setHeader('Content-Length', fileStat.size)
  response.setHeader(
    'Cache-Control',
    pathname.startsWith('/assets/') || pathname.startsWith('/fonts/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  )

  if (request.method === 'HEAD') {
    response.end()
    return
  }

  const stream = createReadStream(filePath)
  stream.on('error', () => response.destroy())
  stream.pipe(response)
}

type AppServerOptions = {
  rateLimit?: RateLimitOptions
  /** Read the client address from X-Forwarded-For (only behind a reverse proxy). */
  trustProxy?: boolean
  /** Where accepted leads are kept. Defaults to SQLite at DATA_DIR/leads.db. */
  store?: LeadStore
  /** Password for /admin. The panel is disabled when unset or under 12 characters. */
  adminPassword?: string
}

export function createAppServer({
  rateLimit = defaultRateLimit,
  trustProxy = process.env.TRUST_PROXY === '1',
  store = createLeadStore(),
  adminPassword = process.env.ADMIN_PASSWORD,
}: AppServerOptions = {}) {
  const takeRateLimit = createRateLimiter(rateLimit)
  const takeLoginAttempt = createRateLimiter(loginRateLimit)
  const handleAdmin = createAdminHandler({
    store,
    password: adminPassword,
    helpers: {
      sendJson,
      readBody,
      isCrossOrigin,
      isJsonRequest,
      takeLoginAttempt: (request) =>
        takeLoginAttempt(clientAddress(request, trustProxy)),
    },
  })

  return createServer(async (request, response) => {
    setSecurityHeaders(response)

    try {
      const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
      if (pathname === '/healthz') {
        response.setHeader('Cache-Control', 'no-store')
        sendJson(response, 200, { ok: true })
      } else if (pathname === '/api/lead') {
        await handleLead(request, response, takeRateLimit, trustProxy, store)
      } else if (pathname.startsWith('/api/admin/')) {
        await handleAdmin(request, response)
      } else {
        await serveStatic(request, response)
      }
    } catch {
      if (!response.headersSent)
        sendJson(response, 500, { ok: false, error: 'Server error' })
      else response.destroy()
    }
  })
}

const isEntryPoint =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntryPoint) {
  const port = Number(process.env.PORT ?? 3000)
  const store = createLeadStore()
  const server = createAppServer({ store })
  server.requestTimeout = 15_000
  server.headersTimeout = 10_000
  server.listen(port, '0.0.0.0', () => {
    console.log(`OTOPO landing page listening on port ${port}`)
  })

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      server.close(() => {
        store.close()
        process.exit(0)
      })
    })
  }
}
