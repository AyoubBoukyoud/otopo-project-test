import { createServer } from 'node:http'
import handler from '../../api/lead.ts'

const validLead = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  company: 'Example Co.',
  service: 'Website design & build',
  budget: '€15–40k',
  message: 'We need a new website for our growing software company.',
  website: '',
}

const server = createServer(async (request, response) => {
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  const body = Buffer.concat(chunks).toString()
  const vercelResponse = {
    setHeader(name, value) {
      response.setHeader(name, value)
    },
    status(code) {
      response.statusCode = code
      return vercelResponse
    },
    json(payload) {
      response.setHeader('Content-Type', 'application/json')
      response.end(JSON.stringify(payload))
    },
  }
  await handler({ method: request.method, body }, vercelResponse)
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const address = server.address()
const url = `http://127.0.0.1:${address.port}/api/lead`

async function post(body, method = 'POST') {
  const startedAt = performance.now()
  const response = await fetch(url, {
    method,
    ...(method === 'POST' ? { body } : {}),
  })
  const payload = await response.json()
  return {
    status: response.status,
    payload,
    allow: response.headers.get('allow'),
    durationMs: Math.round(performance.now() - startedAt),
  }
}

const results = {
  valid: await post(JSON.stringify(validLead)),
  malformed: await post('{bad json'),
  wrongMethod: await post('', 'GET'),
  tooLarge: await post(JSON.stringify({ message: 'x'.repeat(10_241) })),
  invalid: await post(JSON.stringify({ ...validLead, email: 'wrong' })),
  honeypot: await post(JSON.stringify({ website: 'https://spam.example.com' })),
  failureTrigger: await post(
    JSON.stringify({ ...validLead, email: 'fail@example.com' }),
  ),
  slowTrigger: await post(JSON.stringify({ ...validLead, email: 'slow@example.com' })),
}
console.log(JSON.stringify(results, null, 2))
server.close()
