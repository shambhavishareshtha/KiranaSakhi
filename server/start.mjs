import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { loadEnvFile } from 'node:process'
import { createRecordsApi } from './api.mjs'

for (const name of ['.env.local', '.env']) {
  const file = new URL('../' + name, import.meta.url)
  if (existsSync(file)) loadEnvFile(file)
}

const dist = new URL('../dist/', import.meta.url)
if (!existsSync(new URL('index.html', dist))) throw new Error('Run npm run build before starting the server.')

const api = createRecordsApi()
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml', webmanifest: 'application/manifest+json',
}
const publicFiles = new Set(['index.html', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
const host = process.env.KIRANA_HOST || '127.0.0.1'
const port = Number(process.env.KIRANA_PORT || '4183')

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')
  if (url.pathname === '/api/shop' || url.pathname.startsWith('/api/shop/')) {
    url.pathname = url.pathname.slice('/api/shop'.length) || '/'
    return api.handle(req, res, url)
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end('ok')
    return
  }
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
  const asset = /^assets\/[A-Za-z0-9_-]+\.(?:js|css|woff2|png|svg)$/.test(file)
  if (!asset && !publicFiles.has(file)) {
    res.writeHead(404).end()
    return
  }
  try {
    const bytes = await readFile(new URL(file, dist))
    res.writeHead(200, {
      'Content-Type': types[file.split('.').at(-1)],
      'Content-Length': bytes.length,
      'Cache-Control': asset ? 'public, max-age=31536000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : bytes)
  } catch {
    res.writeHead(404).end()
  }
})

server.once('close', api.close)
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => server.close())
}
server.listen(port, host, () => console.log(`Kirana Sakhi on http://${host}:${port}/`))

