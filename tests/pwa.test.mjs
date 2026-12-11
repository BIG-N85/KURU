import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(resolve(projectRoot, 'public/manifest.webmanifest'), 'utf8'))

test('PWA manifest has the KURU identity and standalone GitHub Pages scope', () => {
  assert.equal(manifest.name, 'KURU — Your world. One command center.')
  assert.equal(manifest.short_name, 'KURU')
  assert.equal(manifest.description, 'Your world. One command center.')
  assert.equal(manifest.start_url, '/KURU/')
  assert.equal(manifest.scope, '/KURU/')
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.orientation, 'any')
})

test('regular and maskable icons exist with declared dimensions', async () => {
  for (const dimension of [192, 512]) {
    for (const purpose of ['any', 'maskable']) {
      const icon = manifest.icons.find((entry) => entry.sizes === `${dimension}x${dimension}` && entry.purpose === purpose)
      assert.ok(icon, `missing ${purpose} ${dimension}px icon`)
      const png = await readFile(resolve(projectRoot, 'public', icon.src))
      assert.deepEqual(png.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      assert.equal(png.readUInt32BE(16), dimension)
      assert.equal(png.readUInt32BE(20), dimension)
      const resolved = new URL(icon.src, 'https://big-n85.github.io/KURU/manifest.webmanifest')
      assert.ok(resolved.pathname.startsWith('/KURU/'))
    }
  }
})

test('HTML references the manifest and favicon through Vite base path', async () => {
  const html = await readFile(resolve(projectRoot, 'index.html'), 'utf8')
  const favicon = await readFile(resolve(projectRoot, 'public/favicon.svg'), 'utf8')
  const existingBrandMark = await readFile(resolve(projectRoot, 'favicon.svg'), 'utf8')
  assert.match(html, /href="%BASE_URL%manifest\.webmanifest"/)
  assert.match(html, /href="%BASE_URL%favicon\.svg"/)
  assert.match(html, /name="mobile-web-app-capable" content="yes"/)
  assert.equal(favicon, existingBrandMark)
})
