import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DomainError, isId, openStore } from './store.mjs'
import { createSemanticInterpreter } from './semantic.mjs'

function reply(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}
async function readBody(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) throw new DomainError('invalid')
  let bytes = 0
  const chunks = []
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > 65536) throw new DomainError('invalid')
    chunks.push(chunk)
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error()
    return data
  } catch {
    throw new DomainError('invalid')
  }
}
export function createRecordsApi(semanticEnv = process.env) {
  const file = process.env.KIRANA_DB_PATH
    ? resolve(process.env.KIRANA_DB_PATH)
    : fileURLToPath(new URL('../data/shop.sqlite', import.meta.url))
  mkdirSync(dirname(file), { recursive: true })
  const store = openStore(file)
  const semantic = createSemanticInterpreter(semanticEnv)
  async function handle(req, res, url = new URL(req.url || '/', 'http://localhost')) {
    try {
      if (!['/', '/interpret'].includes(url.pathname)) return reply(res, 404, { error: 'missing' })
      const actor = url.searchParams.get('voice')
      const origin = req.headers.origin
      if (origin && origin !== `http://${req.headers.host}` && origin !== `https://${req.headers.host}`) {
        if (origin !== process.env.KIRANA_ALLOWED_ORIGIN) return reply(res, 403, { error: 'invalid' })
        res.setHeader('Access-Control-Allow-Origin', origin)
        res.setHeader('Vary', 'Origin')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }
      }
      const snapshot = () => ({ ...store.read(actor), semanticEnabled: semantic.configured })
      if (url.pathname === '/interpret') {
        if (req.method !== 'POST') return reply(res, 405, { error: 'invalid' })
        const lifetime = new AbortController()
        res.once('close', () => lifetime.abort())
        const result = await semantic.review(await readBody(req), actor, snapshot, lifetime.signal)
        if (!res.destroyed) return reply(res, 200, result)
        return
      }
      if (req.method === 'GET') return reply(res, 200, snapshot())
      if (req.method !== 'POST') return reply(res, 405, { error: 'invalid' })
      const command = await readBody(req)
      if (command.voice !== undefined && (!isId(actor) || actor !== command.voice)) throw new DomainError('invalid')
      store.mutate(command)
      return reply(res, 200, snapshot())
    } catch (error) {
      if (res.destroyed) return
      if (error instanceof DomainError) return reply(res, 422, { error: error.message })
      console.error('Kirana Sakhi API:', error.code ?? error.name)
      return reply(res, 500, { error: 'unavailable' })
    }
  }
  return { handle, close: () => store.close() }
}

export function recordsPlugin(semanticEnv) {
  function attach(server) {
    const api = createRecordsApi(semanticEnv)
    server.httpServer?.once('close', api.close)
    server.middlewares.use('/api/shop', (req, res) => api.handle(req, res))
  }
  return { name: 'kirana-sakhi-records', configureServer: attach, configurePreviewServer: attach }
}

