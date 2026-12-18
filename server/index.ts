import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import leadHandler from '../api/lead.js'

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
  '.woff2': 'font/woff2',
}

function setSecurityHeaders(response: ServerResponse) {
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.setHeader('X-Frame-Options', 'SAMEORIGIN')
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
}

function sendJson(response: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body)
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Content-Length', Buffer.byteLength(payload))
  response.end(payload)
}

async function readBody(request: IncomingMessage) {
  const contentLength = Number(request.headers['content-length'] ?? 0)
  if (contentLength > MAX_BODY_BYTES) {
    request.resume()
    return null
  }

  const chunks: Buffer[] = []
  let size = 0

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    // Stop reading as soon as the limit is passed instead of draining the upload.
    if (size > MAX_BODY_BYTES) return null
    chunks.push(buffer)
  }

  return Buffer.concat(chunks)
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

async function handleLead(request: IncomingMessage, response: ServerResponse) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'POST') {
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

  await leadHandler({ method: request.method, body }, adapter)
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

  const requestedPath = pathname === '/' ? '/index.html' : pathname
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
    if (extname(pathname)) {
      sendJson(response, 404, { ok: false, error: 'Not found' })
      return
    }
    filePath = resolve(staticDirectory, 'index.html')
    fileStat = await stat(filePath)
  }

  response.statusCode = 200
  response.setHeader(
    'Content-Type',
    mimeTypes[extname(filePath)] ?? 'application/octet-stream',
  )
  response.setHeader('Content-Length', fileStat.size)
  response.setHeader(
    'Cache-Control',
    pathname.startsWith('/assets/')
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

export function createAppServer() {
  return createServer(async (request, response) => {
    setSecurityHeaders(response)

    try {
      const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
      if (pathname === '/healthz') {
        response.setHeader('Cache-Control', 'no-store')
        sendJson(response, 200, { ok: true })
      } else if (pathname === '/api/lead') {
        await handleLead(request, response)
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
  const server = createAppServer()
  server.requestTimeout = 15_000
  server.headersTimeout = 10_000
  server.listen(port, '0.0.0.0', () => {
    console.log(`OTOPO landing page listening on port ${port}`)
  })

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      server.close(() => process.exit(0))
    })
  }
}
