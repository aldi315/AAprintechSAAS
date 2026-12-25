// Screenshot halaman contoh template (viewport ponsel) lewat Chrome DevTools Protocol.
// Pakai: node scripts/ambil-screenshot.mjs <folder-hasil> <slug> [slug...]
// Lokasi Chrome selain bawaan Windows bisa diisi lewat env CHROME_PATH.
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [outDir, ...slugs] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const PORT = 9333
const chrome = spawn(process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(outDir, '.profile')}`,
  '--hide-scrollbars', '--mute-audio', 'about:blank',
], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let target
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200)
  try {
    target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page')
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id) }
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value
const shot = async (file) => {
  const res = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })
  writeFileSync(join(outDir, file), Buffer.from(res.result.data, 'base64'))
}

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
for (const slug of slugs) {
  await send('Page.navigate', { url: `https://undangan.aaprintech.com/preview/${slug}?to=Budi+Santoso` })
  await sleep(6000)
  // tampilkan nama tamu pada sampul, seperti pada tautan bernama
  await evaluate(`(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.trim() === 'Tamu Undangan') n.nodeValue = 'Budi Santoso' })()`)
  await shot(`${slug}-cover.jpg`)
  const clicked = await evaluate(`(() => { const b = [...document.querySelectorAll('button, a')].find((el) => /buka|open|tonton|play/i.test(el.textContent)); if (!b) return null; b.click(); return b.textContent.trim() })()`)
  await sleep(3000)
  for (let n = 1; n <= 3; n++) {
    await shot(`${slug}-isi${n}.jpg`)
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 195, y: 500, deltaX: 0, deltaY: 760 })
    await sleep(2200)
  }
  console.log(slug, 'clicked:', clicked)
}
ws.close()
chrome.kill()
process.exit(0)
