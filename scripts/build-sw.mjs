import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const directory = new URL('../dist/', import.meta.url)
const output = new URL('sw.js', directory)
const template = new URL('./sw.js', import.meta.url)
const appFiles = await readdir(new URL('assets/', directory))
const requiredFiles = [
  'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', ...appFiles.sort().map((file) => `assets/${file}`),
]
const contents = await Promise.all(requiredFiles.map((file) => readFile(new URL(file, directory))))
const source = await readFile(template, 'utf8')
const hash = createHash('sha256').update(source)
for (const content of contents) hash.update(content)

await writeFile(output, source
  .replace('__APP_VERSION__', hash.digest('hex').slice(0, 14))
  .replace('__STATIC_FILES__', JSON.stringify(requiredFiles)), 'utf8')

