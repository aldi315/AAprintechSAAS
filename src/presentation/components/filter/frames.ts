/** Menggambar bingkai filter di canvas 1080×1920. Bagian yang tidak digambar tetap tembus ke foto. */
import type { FilterSlug } from '@/lib/story-filters'

export const FRAME_W = 1080
export const FRAME_H = 1920

/** `heading` menggantikan "THE WEDDING OF" untuk acara selain pernikahan; kosong = tanpa judul. `solo`: acara satu orang */
export interface FrameText { names: string; date: string; heading?: string; solo?: boolean }
export interface FrameFonts { script: string; serif: string; sans: string }
type Ctx = CanvasRenderingContext2D
type Draw = (c: Ctx, t: FrameText, f: FrameFonts) => void
interface Bloom { petal: string; edge: string; core: string }

const TAU = Math.PI * 2
const W = FRAME_W
const H = FRAME_H

/** Acak yang selalu sama hasilnya, supaya bingkai tidak berubah tiap kali digambar */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function at(c: Ctx, x: number, y: number, angle: number, scale: number, draw: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  draw()
  c.restore()
}

/** Gambar yang sama di sisi kanan, dicerminkan */
function bothSides(c: Ctx, draw: () => void) {
  draw()
  c.save()
  c.translate(W, 0)
  c.scale(-1, 1)
  draw()
  c.restore()
}

function leaf(c: Ctx, x: number, y: number, angle: number, len: number, color: string, wide = 0.34) {
  at(c, x, y, angle, 1, () => {
    const g = c.createLinearGradient(0, -len * wide, 0, len * wide)
    g.addColorStop(0, color)
    g.addColorStop(1, shade(color, -0.18))
    c.fillStyle = g
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(len * 0.25, -len * wide, len * 0.7, -len * wide * 0.9, len, 0)
    c.bezierCurveTo(len * 0.7, len * wide * 0.9, len * 0.25, len * wide, 0, 0)
    c.fill()
    c.strokeStyle = shade(color, 0.25)
    c.lineWidth = Math.max(1, len * 0.02)
    c.beginPath()
    c.moveTo(len * 0.05, 0)
    c.lineTo(len * 0.9, 0)
    c.stroke()
  })
}

/** Terang (amount > 0) atau gelap (amount < 0) dari warna #RRGGBB */
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const mix = (v: number) => Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount))
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`
}

function branch(c: Ctx, x: number, y: number, angle: number, len: number, color: string, leaves = 9, size = 0.24, bend = 0.25) {
  at(c, x, y, angle, 1, () => {
    const point = (t: number) => ({ x: len * t, y: -len * bend * t * t })
    c.strokeStyle = shade(color, -0.25)
    c.lineWidth = len * 0.011
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(len * 0.5, 0, len, -len * bend)
    c.stroke()
    for (let i = 1; i <= leaves; i++) {
      const t = i / (leaves + 0.4)
      const p = point(t)
      const tilt = -Math.atan(2 * bend * t)
      const l = len * size * (1.1 - t * 0.5)
      leaf(c, p.x, p.y, tilt - 0.75, l, color)
      leaf(c, p.x, p.y, tilt + 0.75, l * 0.95, color)
    }
    const tip = point(1)
    leaf(c, tip.x, tip.y, -Math.atan(2 * bend), len * size * 0.65, color)
  })
}

/** Mawar/peony: kelopak bertumpuk dari luar ke dalam */
function rose(c: Ctx, x: number, y: number, r: number, b: Bloom, turn = 0) {
  at(c, x, y, turn, 1, () => {
    c.save()
    c.shadowColor = 'rgba(40,20,10,0.28)'
    c.shadowBlur = r * 0.18
    c.shadowOffsetY = r * 0.08
    ring(c, r, 7, 0.56, b, 0)
    c.restore()
    ring(c, r * 0.76, 6, 0.55, b, 0.4)
    ring(c, r * 0.54, 5, 0.56, b, 0.9)
    ring(c, r * 0.34, 4, 0.6, b, 0.2)
    c.fillStyle = b.core
    c.beginPath()
    c.arc(0, 0, r * 0.12, 0, TAU)
    c.fill()
  })
}

function ring(c: Ctx, r: number, count: number, wide: number, b: Bloom, offset: number) {
  for (let i = 0; i < count; i++) {
    at(c, 0, 0, offset + (i / count) * TAU, 1, () => {
      const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r)
      g.addColorStop(0, b.edge)
      g.addColorStop(0.55, b.petal)
      g.addColorStop(1, shade(b.petal, 0.35))
      c.fillStyle = g
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(r * 0.3, -r * wide * 1.15, r * 1.02, -r * wide, r, 0)
      c.bezierCurveTo(r * 1.02, r * wide, r * 0.3, r * wide * 1.15, 0, 0)
      c.fill()
      c.strokeStyle = b.edge
      c.globalAlpha = 0.45
      c.lineWidth = Math.max(1, r * 0.012)
      c.stroke()
      c.globalAlpha = 1
    })
  }
}

/** Bunga lima kelopak berlekuk (sakura, bunga liar) */
function blossom(c: Ctx, x: number, y: number, r: number, b: Bloom, turn = 0) {
  at(c, x, y, turn, 1, () => {
    for (let i = 0; i < 5; i++) {
      at(c, 0, 0, (i / 5) * TAU, 1, () => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
        g.addColorStop(0, b.edge)
        g.addColorStop(0.5, b.petal)
        g.addColorStop(1, shade(b.petal, 0.4))
        c.fillStyle = g
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(r * 0.2, -r * 0.62, r * 0.85, -r * 0.6, r, -r * 0.14)
        c.lineTo(r * 0.88, 0)
        c.lineTo(r, r * 0.14)
        c.bezierCurveTo(r * 0.85, r * 0.6, r * 0.2, r * 0.62, 0, 0)
        c.fill()
      })
    }
    c.strokeStyle = b.core
    c.fillStyle = b.core
    c.lineWidth = Math.max(1, r * 0.035)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36)
      c.stroke()
      c.beginPath()
      c.arc(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38, r * 0.05, 0, TAU)
      c.fill()
    }
  })
}

function dots(c: Ctx, points: [number, number, number][], color: string) {
  c.fillStyle = color
  for (const [x, y, r] of points) {
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
  }
}

/** Rangkaian bunga yang tumbuh dari sudut kiri bawah (0,0) ke kanan atas */
function bouquet(c: Ctx, x: number, y: number, scale: number, main: Bloom, second: Bloom, green: string) {
  at(c, x, y, 0, scale, () => {
    branch(c, 60, -90, -1.25, 430, green, 9)
    branch(c, 160, -60, -0.62, 400, shade6(green, 0.18), 9)
    branch(c, 120, -20, -0.12, 430, green, 9, 0.22, -0.1)
    branch(c, 30, -160, -1.62, 380, shade6(green, 0.25), 8, 0.2, -0.15)
    blossom(c, 330, -210, 62, second, 0.3)
    blossom(c, 90, -390, 58, second, 1.1)
    blossom(c, 395, -70, 56, second, 0.8)
    rose(c, 215, -285, 92, second, 0.6)
    rose(c, 285, -95, 104, main, 0.2)
    rose(c, 70, -240, 118, main, 1.2)
    rose(c, 120, -70, 140, main, 0.4)
    dots(c, [[430, -170, 10], [455, -205, 8], [410, -230, 7], [190, -430, 9], [225, -455, 7], [30, -455, 9]], second.petal)
  })
}

/** Seperti shade, tetapi hasilnya tetap #RRGGBB supaya bisa diolah lagi */
function shade6(hex: string, amount: number) {
  const [r, g, b] = shade(hex, amount).match(/\d+/g)!.map(Number)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function star(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x, y, x + r, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.fill()
}

const gold = (c: Ctx, x0 = 0, y0 = 0, x1 = W, y1 = H) => {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  ;['#8A6414', '#F3DB8D', '#B8860B', '#FFF0B8', '#A6720F'].forEach((color, i) => g.addColorStop(i / 4, color))
  return g
}

/** Emas terang untuk tulisan di latar gelap; koordinatnya mengikuti titik tengah tulisan */
const goldText = (c: Ctx) => {
  const g = c.createLinearGradient(-360, -60, 360, 20)
  ;['#E9C25A', '#FFF0B8', '#E2B21C', '#FFF3C9', '#DDAF3A'].forEach((color, i) => g.addColorStop(i / 4, color))
  return g
}

/** Peredup di tepi foto supaya tulisan tetap terbaca di foto terang maupun gelap */
function scrim(c: Ctx, from: number, to: number, color: string, alpha: number) {
  const g = c.createLinearGradient(0, from, 0, to)
  g.addColorStop(0, `rgba(${color},0)`)
  g.addColorStop(0.45, `rgba(${color},${alpha * 0.86})`)
  g.addColorStop(1, `rgba(${color},${alpha})`)
  c.fillStyle = g
  c.fillRect(0, Math.min(from, to), W, Math.abs(to - from))
}

interface TextOptions { font: string; size: number; color: string | CanvasGradient; max?: number; align?: CanvasTextAlign; spacing?: number; angle?: number }

function text(c: Ctx, value: string, x: number, y: number, o: TextOptions) {
  if (!value) return
  c.save()
  c.translate(x, y)
  c.rotate(o.angle ?? 0)
  c.textAlign = o.align ?? 'center'
  c.textBaseline = 'alphabetic'
  c.fillStyle = o.color
  // letterSpacing belum ada di semua browser; tanpanya tulisan hanya lebih rapat
  if ('letterSpacing' in c) c.letterSpacing = `${o.spacing ?? 0}px`
  c.font = `${o.size}px ${o.font}`
  const wide = c.measureText(value).width
  const max = o.max ?? 860
  if (wide > max) {
    const ratio = max / wide
    if ('letterSpacing' in c) c.letterSpacing = `${(o.spacing ?? 0) * ratio}px`
    c.font = `${o.size * ratio}px ${o.font}`
  }
  c.fillText(value, 0, 0)
  c.restore()
}

const title = (c: Ctx, t: FrameText, f: FrameFonts, y: number, color: string | CanvasGradient, value = 'THE WEDDING OF') =>
  text(c, t.heading ?? value, W / 2, y, { font: f.sans, size: 32, color, spacing: 9 })

function archPath(c: Ctx, x: number, y: number, w: number, bottom: number) {
  c.beginPath()
  c.moveTo(x, bottom)
  c.lineTo(x, y + w / 2)
  c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0)
  c.lineTo(x + w, bottom)
  c.closePath()
}

/** Lengkung runcing seperti pintu masjid */
function pointedPath(c: Ctx, x: number, y: number, w: number, bottom: number) {
  const mid = x + w / 2
  c.moveTo(x, bottom)
  c.lineTo(x, y + 470)
  c.bezierCurveTo(x, y + 230, mid - 190, y + 200, mid, y)
  c.bezierCurveTo(mid + 190, y + 200, x + w, y + 230, x + w, y + 470)
  c.lineTo(x + w, bottom)
  c.closePath()
}

function lantern(c: Ctx, x: number, length: number, s: number) {
  c.strokeStyle = '#E6C46A'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(x, 0)
  c.lineTo(x, length)
  c.stroke()
  at(c, x, length, 0, s, () => {
    const glow = c.createRadialGradient(0, 78, 5, 0, 78, 120)
    glow.addColorStop(0, 'rgba(255,221,130,0.75)')
    glow.addColorStop(1, 'rgba(255,221,130,0)')
    c.fillStyle = glow
    c.fillRect(-120, -42, 240, 240)
    c.fillStyle = '#E6C46A'
    c.beginPath()
    c.arc(0, 4, 9, 0, TAU)
    c.moveTo(-34, 38)
    c.quadraticCurveTo(-22, 14, 0, 8)
    c.quadraticCurveTo(22, 14, 34, 38)
    c.closePath()
    c.fill()
    c.fillStyle = '#FFF1C2'
    c.beginPath()
    c.moveTo(-32, 40)
    c.lineTo(32, 40)
    c.lineTo(24, 118)
    c.lineTo(-24, 118)
    c.closePath()
    c.fill()
    c.strokeStyle = '#B98A25'
    c.lineWidth = 5
    c.stroke()
    c.beginPath()
    c.moveTo(-10, 40)
    c.lineTo(-8, 118)
    c.moveTo(10, 40)
    c.lineTo(8, 118)
    c.stroke()
    c.fillStyle = '#E6C46A'
    c.fillRect(-30, 116, 60, 12)
    c.fillRect(-2, 128, 4, 34)
  })
}

function pampas(c: Ctx, x: number, y: number, angle: number, len: number, color: string, seed: number) {
  const rnd = seeded(seed)
  at(c, x, y, angle, 1, () => {
    c.lineCap = 'round'
    c.strokeStyle = shade(color, -0.3)
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(len, 0)
    c.stroke()
    for (let i = 0; i < 260; i++) {
      const t = 0.4 + rnd() * 0.6
      const fat = Math.sin(((t - 0.4) / 0.6) * Math.PI) * len * 0.11 + 8
      const side = rnd() < 0.5 ? -1 : 1
      c.strokeStyle = shade(color, rnd() * 0.55 - 0.12)
      c.globalAlpha = 0.75
      c.lineWidth = 2.5
      c.beginPath()
      c.moveTo(len * t, 0)
      c.quadraticCurveTo(len * (t + 0.04), side * fat * 0.7 * rnd(), len * (t + 0.09), side * fat * (0.4 + rnd() * 0.6))
      c.stroke()
    }
    c.globalAlpha = 1
  })
}

/** Batik kawung: empat kelopak lonjong yang bertemu di tengah */
function kawung(c: Ctx, y: number, height: number) {
  c.save()
  c.beginPath()
  c.rect(0, y, W, height)
  c.clip()
  c.fillStyle = '#3B2210'
  c.fillRect(0, y, W, height)
  const cell = 108
  for (let row = -1; row * cell < height + cell; row++) {
    for (let col = 0; col <= W / cell; col++) {
      at(c, col * cell + cell / 2, y + row * cell + cell / 2 + 10, 0, 1, () => {
        for (let i = 0; i < 4; i++) {
          at(c, 0, 0, Math.PI / 4 + (i * Math.PI) / 2, 1, () => {
            c.fillStyle = '#C98F3C'
            c.beginPath()
            c.ellipse(39, 0, 33, 21, 0, 0, TAU)
            c.fill()
            c.fillStyle = '#F1DDAF'
            c.beginPath()
            c.ellipse(39, 0, 24, 13, 0, 0, TAU)
            c.fill()
            c.fillStyle = '#3B2210'
            c.beginPath()
            c.ellipse(39, 0, 14, 3.5, 0, 0, TAU)
            c.fill()
          })
        }
        star(c, 0, 0, 10, '#F1DDAF')
      })
    }
  }
  c.restore()
}

const BLUSH: Bloom = { petal: '#F2B9BE', edge: '#CF7F8A', core: '#A34E5B' }
const IVORY: Bloom = { petal: '#FFF1E2', edge: '#E9C3A6', core: '#C98A4B' }
const PEACH: Bloom = { petal: '#F6C3A0', edge: '#DB8E63', core: '#A85A32' }
const SAKURA: Bloom = { petal: '#FBD3DE', edge: '#E88BA7', core: '#B8446A' }

const frames: Record<FilterSlug, Draw> = {
  'mawar-blush': (c, t, f) => {
    scrim(c, 1060, H, '255,246,243', 0.97)
    c.strokeStyle = '#D9929B'
    c.lineWidth = 3
    c.strokeRect(48, 48, W - 96, H - 96)
    bothSides(c, () => bouquet(c, -70, H + 60, 0.88, BLUSH, IVORY, '#7E9A78'))
    at(c, W, 0, Math.PI, 1, () => bouquet(c, -30, 30, 0.6, BLUSH, IVORY, '#7E9A78'))
    title(c, t, f, 1330, '#8A4450')
    text(c, t.names, W / 2, 1462, { font: f.script, size: 138, color: '#7A2F3D', max: 800 })
    text(c, t.date, W / 2, 1540, { font: f.serif, size: 48, color: '#8A4450' })
  },

  'gapura-emas': (c, t, f) => {
    scrim(c, 1180, H, '28,20,6', 0.88)
    const g = gold(c)
    c.strokeStyle = g
    c.lineWidth = 9
    archPath(c, 70, 90, W - 140, H - 70)
    c.stroke()
    c.lineWidth = 3
    archPath(c, 98, 118, W - 196, H - 98)
    c.stroke()
    bothSides(c, () => {
      branch(c, 58, 760, -1.42, 520, '#C9A03A', 10, 0.2, 0.42)
      branch(c, 60, 740, -1.72, 330, '#E6C97A', 8, 0.2, 0.1)
      branch(c, 62, H - 80, -0.5, 300, '#C9A03A', 8, 0.2, 0.2)
      branch(c, 62, H - 80, -1.3, 340, '#E6C97A', 8, 0.2, 0.15)
    })
    title(c, t, f, 1490, '#F6E3AE')
    text(c, t.names, W / 2, 1630, { font: f.script, size: 146, color: goldText(c), max: 760 })
    text(c, t.date, W / 2, 1716, { font: f.serif, size: 50, color: '#F6E3AE' })
  },

  'daun-zaitun': (c, t, f) => {
    scrim(c, 1300, H, '24,34,22', 0.82)
    c.strokeStyle = 'rgba(255,255,255,0.9)'
    c.lineWidth = 4
    c.strokeRect(56, 56, W - 112, H - 112)
    bothSides(c, () => {
      branch(c, -30, -20, 0.95, 640, '#6F8A5E', 12, 0.2, 0.25)
      branch(c, 60, -30, 0.5, 520, '#8FA67A', 11, 0.2, 0.2)
      branch(c, 220, -40, 0.62, 360, '#5C7650', 9, 0.22, 0.1)
      branch(c, -30, 160, 1.3, 520, '#A8BA93', 11, 0.18, 0.15)
      branch(c, -20, H + 10, -1.05, 420, '#6F8A5E', 10, 0.2, 0.15)
      branch(c, -20, H + 10, -0.45, 380, '#8FA67A', 10, 0.2, 0.1)
    })
    title(c, t, f, 1530, '#FFFFFF')
    text(c, t.names, W / 2, 1670, { font: f.script, size: 144, color: '#FFFFFF', max: 780 })
    text(c, t.date, W / 2, 1752, { font: f.serif, size: 50, color: '#E4ECD9' })
  },

  'malam-berkah': (c, t, f) => {
    const sky = c.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#0D1B3D')
    sky.addColorStop(1, '#173463')
    c.fillStyle = sky
    c.beginPath()
    c.rect(0, 0, W, H)
    pointedPath(c, 90, 210, W - 180, 1460)
    c.fill('evenodd')
    c.strokeStyle = gold(c, 0, 200, W, 1460)
    c.lineWidth = 9
    c.beginPath()
    pointedPath(c, 90, 210, W - 180, 1460)
    c.stroke()
    c.lineWidth = 3
    c.beginPath()
    pointedPath(c, 66, 168, W - 132, 1484)
    c.stroke()
    const rnd = seeded(11)
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W
      const y = rnd() * 440
      if (Math.abs(x - W / 2) > y * 1.1 - 120) star(c, x, y, 3 + rnd() * 10, '#F6E3AE')
    }
    c.fillStyle = '#F6E3AE'
    c.beginPath()
    c.arc(W / 2 - 4, 96, 52, 0.55, TAU - 0.55)
    c.arc(W / 2 + 18, 96, 42, TAU - 0.72, 0.72, true)
    c.fill()
    lantern(c, 150, 210, 1.05)
    lantern(c, 262, 90, 0.8)
    lantern(c, W - 150, 210, 1.05)
    lantern(c, W - 262, 90, 0.8)
    title(c, t, f, 1580, '#E9D6A0', 'WALIMATUL URSY')
    text(c, t.names, W / 2, 1716, { font: f.script, size: 142, color: goldText(c), max: 840 })
    text(c, t.date, W / 2, 1802, { font: f.serif, size: 50, color: '#F3E9CF' })
  },

  'polaroid-kenangan': (c, t, f) => {
    c.fillStyle = '#FBF6EA'
    c.beginPath()
    c.rect(0, 0, W, H)
    c.rect(76, 150, W - 152, 1330)
    c.fill('evenodd')
    c.strokeStyle = 'rgba(58,37,8,0.18)'
    c.lineWidth = 3
    c.strokeRect(76, 150, W - 152, 1330)
    const tape = (x: number, y: number, a: number) => at(c, x, y, a, 1, () => {
      c.fillStyle = 'rgba(232,190,126,0.88)'
      c.fillRect(-130, -36, 260, 72)
      c.fillStyle = 'rgba(255,255,255,0.28)'
      for (let i = -110; i < 130; i += 40) c.fillRect(i, -36, 14, 72)
    })
    tape(130, 150, -0.6)
    tape(W - 130, 150, 0.6)
    text(c, t.names, W / 2, 1662, { font: f.script, size: 152, color: '#3A2508', max: 880 })
    text(c, t.date, W / 2, 1758, { font: f.serif, size: 54, color: '#7A5B33' })
    c.fillStyle = '#C0563F'
    at(c, W / 2, 1812, 0, 1.5, () => {
      c.beginPath()
      c.moveTo(0, 26)
      c.bezierCurveTo(-34, 0, -18, -18, 0, -2)
      c.bezierCurveTo(18, -18, 34, 0, 0, 26)
      c.fill()
    })
  },

  'garis-putih': (c, t, f) => {
    scrim(c, 1220, H, '0,0,0', 0.68)
    scrim(c, 360, 0, '0,0,0', 0.4)
    c.strokeStyle = '#FFFFFF'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(300, 80)
    c.lineTo(80, 80)
    c.lineTo(80, 460)
    c.moveTo(W - 300, H - 80)
    c.lineTo(W - 80, H - 80)
    c.lineTo(W - 80, H - 460)
    c.stroke()
    const names = t.names.split(/\s*&\s*/)
    text(c, names[0], 90, names[1] ? 1590 : 1720, { font: f.serif, size: 176, color: '#FFFFFF', align: 'left', max: 800 })
    if (names[1]) text(c, `& ${names[1]}`, 90, 1756, { font: f.serif, size: 176, color: '#FFFFFF', align: 'left', max: 800 })
    text(c, t.heading ?? 'THE WEDDING OF', 96, names[1] ? 1400 : 1530, { font: f.sans, size: 32, color: '#FFFFFF', align: 'left', spacing: 9 })
    text(c, t.date.toUpperCase(), W - 96, 110, { font: f.sans, size: 34, color: '#FFFFFF', align: 'left', spacing: 7, angle: Math.PI / 2, max: 1000 })
  },

  'senja-boho': (c, t, f) => {
    const arc = (r: number, color: string) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(W / 2, H + 60, r, Math.PI, 0)
      c.fill()
    }
    arc(690, 'rgba(236,196,160,0.96)')
    arc(610, '#DDA27A')
    arc(530, '#C67B52')
    c.fillStyle = '#F2D9BC'
    c.beginPath()
    c.arc(W - 40, 60, 250, 0, TAU)
    c.fill()
    c.fillStyle = '#D08A5E'
    c.beginPath()
    c.arc(W - 10, 30, 180, 0, TAU)
    c.fill()
    pampas(c, 0, H - 260, -1.3, 720, '#D9BE97', 3)
    pampas(c, -20, H - 200, -1.62, 620, '#C9A578', 7)
    pampas(c, 20, H - 220, -0.95, 520, '#E6D2B2', 13)
    pampas(c, W + 10, H - 240, -1.85, 600, '#D9BE97', 17)
    pampas(c, W + 30, H - 200, -1.55, 500, '#C9A578', 23)
    title(c, t, f, 1580, '#FFF3E2')
    text(c, t.names, W / 2, 1714, { font: f.script, size: 136, color: '#FFFFFF', max: 760 })
    text(c, t.date, W / 2, 1800, { font: f.serif, size: 52, color: '#FFF3E2' })
  },

  'sakura': (c, t, f) => {
    scrim(c, 1180, H, '255,240,245', 0.97)
    c.strokeStyle = '#5B3A33'
    c.lineCap = 'round'
    const limb = (width: number, ...p: number[]) => {
      c.lineWidth = width
      c.beginPath()
      c.moveTo(p[0], p[1])
      c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7])
      c.stroke()
    }
    limb(26, W + 20, 60, 860, 60, 640, 260, 330, 210)
    limb(14, 800, 90, 760, 300, 800, 420, 700, 560)
    limb(12, 560, 205, 480, 120, 380, 90, 250, 80)
    limb(20, W + 20, 420, 980, 520, 1010, 720, 900, 880)
    limb(9, 330, 210, 280, 240, 220, 300, 180, 380)
    ;([[330, 205, 74], [430, 235, 60], [540, 190, 82], [650, 210, 66], [760, 130, 84], [890, 90, 78], [1000, 130, 70], [250, 80, 56], [360, 100, 50], [185, 370, 52], [235, 285, 46], [785, 300, 66], [760, 430, 72], [700, 555, 60], [830, 370, 46], [1000, 560, 80], [1005, 700, 64], [905, 870, 70], [950, 780, 52], [1040, 440, 74]] as const)
      .forEach(([x, y, r], i) => blossom(c, x, y, r, SAKURA, i * 0.9))
    const rnd = seeded(5)
    for (let i = 0; i < 26; i++) {
      const x = 60 + rnd() * 900
      const y = 560 + rnd() * 1250
      if (y > 1420 && y < 1760) continue
      leaf(c, x, y, rnd() * TAU, 22 + rnd() * 22, '#F6B7C8', 0.42)
    }
    title(c, t, f, 1500, '#9A3B5A')
    text(c, t.names, W / 2, 1640, { font: f.script, size: 146, color: '#8A2B4C', max: 860 })
    text(c, t.date, W / 2, 1726, { font: f.serif, size: 50, color: '#9A3B5A' })
  },

  'kilau-emas': (c, t, f) => {
    scrim(c, 1120, H, '14,10,4', 0.97)
    scrim(c, 520, 0, '14,10,4', 0.92)
    const rnd = seeded(42)
    const tones = ['#F9E7A8', '#E2B21C', '#C8941B', '#FFF7D8', '#A6720F']
    for (let i = 0; i < 1500; i++) {
      const top = rnd() < 0.45
      const depth = Math.pow(rnd(), 2.1)
      const y = top ? depth * 520 : H - depth * 800
      c.globalAlpha = 0.45 + rnd() * 0.55
      dots(c, [[rnd() * W, y, 1.2 + rnd() * rnd() * 8]], tones[Math.floor(rnd() * tones.length)])
    }
    c.globalAlpha = 1
    for (let i = 0; i < 26; i++) star(c, rnd() * W, i % 2 ? rnd() * 420 : 1300 + rnd() * 560, 12 + rnd() * 26, '#FFF3C4')
    // Bidang tenang di belakang nama
    const calm = c.createRadialGradient(W / 2, 1600, 60, W / 2, 1600, 430)
    calm.addColorStop(0, 'rgba(14,10,4,0.95)')
    calm.addColorStop(0.7, 'rgba(14,10,4,0.75)')
    calm.addColorStop(1, 'rgba(14,10,4,0)')
    c.fillStyle = calm
    c.fillRect(0, 1160, W, 760)
    title(c, t, f, 1490, '#F6E3AE')
    text(c, t.names, W / 2, 1636, { font: f.script, size: 154, color: goldText(c), max: 860 })
    text(c, t.date, W / 2, 1728, { font: f.serif, size: 52, color: '#F6E3AE' })
  },

  'lingkar-bunga': (c, t, f) => {
    const cx = W / 2
    const cy = 800
    const rx = 420
    const ry = 560
    c.fillStyle = '#FFF8EE'
    c.beginPath()
    c.rect(0, 0, W, H)
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU)
    c.fill('evenodd')
    c.strokeStyle = gold(c)
    c.lineWidth = 7
    c.beginPath()
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU)
    c.stroke()
    const spot = (a: number, out = 0) => ({ x: cx + Math.cos(a) * (rx + out), y: cy + Math.sin(a) * (ry + out) })
    for (const start of [Math.PI * 0.25, Math.PI * 1.25]) {
      for (let i = -5; i <= 5; i++) {
        const a = start + i * 0.15
        const p = spot(a, 6)
        const away = Math.atan2(p.y - cy, p.x - cx)
        const turn = away + (i < 0 ? -1.15 : 1.15)
        branch(c, p.x, p.y, turn, 215 - Math.abs(i) * 12, i % 2 ? '#8FA67A' : '#A9B78C', 6, 0.3, 0.1)
      }
      for (let i = -4; i <= 4; i++) {
        const p = spot(start + i * 0.15, i % 2 ? 34 : -4)
        const r = 112 - Math.abs(i) * 14
        if (i % 2) blossom(c, p.x, p.y, r * 0.8, IVORY, i)
        else rose(c, p.x, p.y, r, i % 4 ? IVORY : PEACH, i)
      }
    }
    title(c, t, f, 1560, '#A4683F')
    text(c, t.names, W / 2, 1696, { font: f.script, size: 146, color: '#7C4524', max: 880 })
    text(c, t.date, W / 2, 1782, { font: f.serif, size: 52, color: '#A4683F' })
  },

  'strip-film': (c, t, f) => {
    c.fillStyle = '#12100E'
    c.beginPath()
    c.rect(0, 0, W, H)
    c.roundRect(150, 130, W - 300, 1350, 26)
    for (let y = 38; y < H; y += 108) {
      c.roundRect(42, y, 62, 70, 12)
      c.roundRect(W - 104, y, 62, 70, 12)
    }
    c.fill('evenodd')
    text(c, 'AAP 400', 170, 92, { font: f.sans, size: 34, color: '#E7A93B', align: 'left', spacing: 5 })
    text(c, '▶ 24A', W - 170, 92, { font: f.sans, size: 34, color: '#E7A93B', align: 'right', spacing: 4 })
    text(c, t.names, W / 2, 1650, { font: f.script, size: 142, color: '#FFF6E0', max: 740 })
    text(c, t.date.toUpperCase(), W / 2, 1744, { font: f.sans, size: 36, color: '#E7A93B', spacing: 6, max: 720 })
    title(c, t, f, 1836, '#8D8374', 'OUR WEDDING DAY')
  },

  'kawung': (c, t, f) => {
    kawung(c, 0, 226)
    kawung(c, 1440, 480)
    c.fillStyle = gold(c, 0, 0, W, 0)
    c.fillRect(0, 226, W, 12)
    c.fillRect(0, 1428, W, 12)
    c.fillRect(0, 250, W, 4)
    c.fillRect(0, 1412, W, 4)
    c.fillStyle = '#3B2210'
    c.strokeStyle = gold(c, 120, 1500, 960, 1860)
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(210, 1510)
    c.lineTo(W - 210, 1510)
    c.quadraticCurveTo(W - 200, 1580, W - 100, 1590)
    c.lineTo(W - 100, 1770)
    c.quadraticCurveTo(W - 200, 1780, W - 210, 1850)
    c.lineTo(210, 1850)
    c.quadraticCurveTo(200, 1780, 100, 1770)
    c.lineTo(100, 1590)
    c.quadraticCurveTo(200, 1580, 210, 1510)
    c.closePath()
    c.fill()
    c.stroke()
    title(c, t, f, 1588, '#E9CB8B')
    text(c, t.names, W / 2, 1712, { font: f.script, size: 126, color: goldText(c), max: 720 })
    text(c, t.date, W / 2, 1796, { font: f.serif, size: 48, color: '#F1DDAF', max: 640 })
  },
}

/** Canvas boleh berukuran apa pun asal 9:16; bingkainya mengikuti */
export function drawFrame(canvas: HTMLCanvasElement, slug: FilterSlug, t: FrameText, f: FrameFonts, clear = true) {
  const c = canvas.getContext('2d')
  if (!c) return
  c.save()
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
  if (clear) c.clearRect(0, 0, W, H)
  frames[slug](c, t, f)
  c.restore()
}

/** Tanda pada foto hasil coba, supaya contoh tidak dipakai di acara sungguhan */
export function drawSampleMark(canvas: HTMLCanvasElement, f: FrameFonts) {
  const c = canvas.getContext('2d')
  if (!c) return
  c.save()
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
  c.shadowColor = 'rgba(0,0,0,0.5)'
  c.shadowBlur = 8
  text(c, 'CONTOH · AA PRINTECH', W / 2, 1010, { font: f.sans, size: 58, color: 'rgba(255,255,255,0.72)', spacing: 8, angle: -0.42, max: 1000 })
  c.restore()
}
