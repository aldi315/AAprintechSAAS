import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { TransitionSeries, linearTiming } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { C, FONT, PRICE_FROM, SITE } from '../undangan/data'
import { Chip, Phone, Rise, Screen, fill, useEnter } from '../undangan/ui'
import { SHOTS, STEPS, type Shot } from './data'
import { NARRATION } from './narasi'

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const ease = Easing.inOut(Easing.cubic)
const image = (name: string) => staticFile(`tutorial/${name}.jpg`)

// Jendela tempat screenshot 1920×1080 ditampilkan
const WIN = { left: 160, top: 156, width: 1600, height: 900 }
const K = WIN.width / 1920

const FPS = 30
const T = 12
/** Jeda sebelum narator mulai bicara di tiap bagian */
const LEAD = 8
const spoken = (id: keyof typeof NARRATION) => Math.ceil(NARRATION[id] * FPS)
/** Lama sebuah bagian: minimal `base`, diperpanjang bila narasinya lebih lama */
const fit = (id: keyof typeof NARRATION, base: number, tail = LEAD) => Math.max(base, spoken(id) + LEAD + tail)

// Layar dalam satu langkah diperlambat rata supaya narasi langkah itu muat
const STRETCH = new Map(
  STEPS.map((step) => {
    const base = SHOTS.reduce((sum, s) => (s.step === step ? sum + s.frames : sum), 0)
    return [step, fit(step, base) / base]
  }),
)
const FLOW = SHOTS.map((s) => ({ ...s, frames: Math.round(s.frames * STRETCH.get(s.step)!) }))
const STARTS = FLOW.reduce<number[]>((list, _, i) => [...list, i === 0 ? 0 : list[i - 1] + FLOW[i - 1].frames], [])
const FLOW_FRAMES = STARTS[STARTS.length - 1] + FLOW[FLOW.length - 1].frames

/** Perbesaran dan geseran kamera, dijaga agar tepi gambar tidak pernah terlihat */
function camera(focus: Shot['focus']) {
  const [fx, fy, z] = focus ?? [960, 540, 1]
  return {
    z,
    x: Math.min(0, Math.max(1920 - 1920 * z, 960 - fx * z)),
    y: Math.min(0, Math.max(1080 - 1080 * z, 540 - fy * z)),
  }
}

/** Posisi kursor (px gambar) setelah shot ke-i selesai */
const cursorAfter = (i: number): [number, number] => {
  for (let n = i; n >= 0; n--) {
    const click = SHOTS[n].click
    if (click) return [click[0] * 1.5, click[1] * 1.5]
  }
  return [1500, 900]
}

function Cursor({ x, y, press }: { x: number; y: number; press: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      {/* Gelombang saat klik */}
      {press > 0 && press < 1 && (
        <div style={{ position: 'absolute', left: -60, top: -60, width: 120, height: 120, borderRadius: 60, border: `7px solid ${C.gold}`, backgroundColor: 'rgba(226,178,28,0.25)', transform: `scale(${0.3 + press})`, opacity: 1 - press }} />
      )}
      <svg width="46" height="56" viewBox="0 0 23 28" style={{ position: 'absolute', left: -4, top: -3, transform: `scale(${press > 0 && press < 0.35 ? 0.85 : 1})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))' }}>
        <path d="M2 1.500v21l5.500-5 3.500 8.500 4.200-1.800-3.500-8.200h8z" fill="#fff" stroke="#22180A" strokeWidth="1.600" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

function StepBar({ current }: { current: number }) {
  return (
    <div style={{ position: 'absolute', top: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16 }}>
      {STEPS.map((label, i) => {
        const active = i === current
        const done = i < current
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 26px 10px 10px', borderRadius: 999, fontSize: 27, fontWeight: 700, backgroundColor: active ? C.gold : done ? C.brown : 'rgba(58,37,8,0.08)', color: active ? '#24170A' : done ? '#fff' : '#8A7A5C' }}>
            <span style={{ width: 38, height: 38, borderRadius: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, backgroundColor: active ? '#fff' : done ? C.gold : 'rgba(58,37,8,0.1)', color: active || done ? '#24170A' : '#8A7A5C' }}>
              {done ? '✓' : i + 1}
            </span>
            {label}
          </div>
        )
      })}
    </div>
  )
}

/** Rekaman langkah demi langkah: screenshot, kamera, dan kursor */
function FlowScene() {
  const frame = useCurrentFrame()
  let i = 0
  while (i < FLOW.length - 1 && frame >= STARTS[i + 1]) i++
  const shot = FLOW[i]
  const t = frame - STARTS[i]

  const from = camera(SHOTS[Math.max(0, i - 1)].focus)
  const to = camera(shot.focus)
  const move = interpolate(t, [0, 22], [0, 1], { ...clamp, easing: ease })
  const cam = { z: from.z + (to.z - from.z) * move, x: from.x + (to.x - from.x) * move, y: from.y + (to.y - from.y) * move }

  const clickAt = shot.frames - 9
  const start = cursorAfter(i - 1)
  const end = shot.click ? cursorAfter(i) : start
  const travel = interpolate(t, [6, clickAt - 4], [0, 1], { ...clamp, easing: ease })
  const px = start[0] + (end[0] - start[0]) * travel
  const py = start[1] + (end[1] - start[1]) * travel
  const press = shot.click ? interpolate(t, [clickAt, shot.frames], [0, 1], clamp) : 0

  const appear = interpolate(t, [0, 7], [0, 1], clamp)
  const newCaption = i === 0 || SHOTS[i - 1].caption !== shot.caption
  const caption = newCaption ? interpolate(t, [0, 10], [0, 1], clamp) : 1

  return (
    <Screen>
      <StepBar current={STEPS.indexOf(shot.step)} />
      <div style={{ position: 'absolute', top: 94, left: 0, right: 0, textAlign: 'center', fontSize: 38, fontWeight: 700, opacity: caption, transform: `translateY(${(1 - caption) * 16}px)` }}>{shot.caption}</div>
      <div style={{ position: 'absolute', ...WIN, overflow: 'hidden', borderRadius: 22, backgroundColor: '#140E06', boxShadow: '0 40px 80px -35px rgba(58,37,8,0.65)' }}>
        <div style={{ width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${K})` }}>
          <div style={{ position: 'relative', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})` }}>
            {i > 0 && appear < 1 && <Img src={image(SHOTS[i - 1].image)} style={fill} />}
            <Img src={image(shot.image)} style={{ ...fill, opacity: i === 0 ? 1 : appear }} />
          </div>
        </div>
        <Cursor x={(px * cam.z + cam.x) * K} y={(py * cam.z + cam.y) * K} press={press} />
      </div>
    </Screen>
  )
}

function IntroScene() {
  const phone = useEnter(6, 200)
  return (
    <Screen>
      <div style={{ position: 'absolute', left: 130, top: 190, width: 1160 }}>
        <Rise delay={0}>
          <Img src={staticFile('aaprintech-logo.webp')} style={{ width: 520 }} />
        </Rise>
        <Rise delay={8} style={{ marginTop: 60, fontSize: 108, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.035em' }}>
          Buat undangan
          <br />
          digital sendiri
        </Rise>
        <Rise delay={18} style={{ marginTop: 34, fontSize: 44, fontWeight: 500, color: C.body }}>
          Pilih template, desain, tambah fitur, sampai bayar.
        </Rise>
        <Rise delay={30} style={{ marginTop: 56 }}>
          <Chip style={{ backgroundColor: C.brown, color: '#fff' }}>{SITE}</Chip>
        </Rise>
      </div>
      <div style={{ position: 'absolute', right: 190, top: 80 + (1 - phone) * 600, transform: 'rotate(4deg)' }}>
        <Phone width={440}>
          <Img src={image('30-tamu-sampul')} style={fill} />
        </Phone>
      </div>
    </Screen>
  )
}

const GUEST_SCREENS = ['30-tamu-sampul', '31-tamu-isi1', '31-tamu-isi3']

function ResultScene() {
  return (
    <Screen>
      <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center' }}>
        <Rise delay={4} style={{ fontSize: 74, fontWeight: 800, letterSpacing: '-0.03em' }}>
          Begini yang diterima tamu
        </Rise>
        <Rise delay={14} style={{ marginTop: 12, fontSize: 38, color: C.body }}>
          Nama tamu tampil di sampul, lengkap dengan cerita, acara, RSVP, dan selfie.
        </Rise>
      </div>
      {GUEST_SCREENS.map((name, i) => (
        <Rise key={name} delay={16 + i * 9} distance={260} style={{ position: 'absolute', left: 310 + i * 480, top: 290 }}>
          <Phone width={340}>
            <Img src={image(name)} style={fill} />
          </Phone>
        </Rise>
      ))}
    </Screen>
  )
}

function OutroScene() {
  const button = useEnter(26, 11)
  return (
    <Screen dark>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <Rise delay={0}>
          <Img src={staticFile('aaprintech-logo.webp')} style={{ width: 600 }} />
        </Rise>
        <Rise delay={8} style={{ marginTop: 60, fontSize: 86, fontWeight: 800, letterSpacing: '-0.03em' }}>
          Buat undanganmu sekarang
        </Rise>
        <Rise delay={16} style={{ marginTop: 24, fontSize: 48, color: C.soft }}>
          Mulai <b style={{ color: C.gold }}>Rp {PRICE_FROM.toLocaleString('id-ID')}</b> per undangan · Buat & edit gratis
        </Rise>
        <div style={{ marginTop: 70, transform: `scale(${button})`, padding: '34px 90px', borderRadius: 999, background: 'linear-gradient(180deg, #F2CF2E, #D49B16)', color: '#24170A', fontSize: 62, fontWeight: 800 }}>
          {SITE}
        </div>
        <Rise delay={40} style={{ marginTop: 46, fontSize: 38, color: C.soft }}>
          Mau dibuatkan, terima beres? Hubungi admin kami.
        </Rise>
      </div>
    </Screen>
  )
}

const SCENES = [
  { id: 'intro', frames: fit('intro', 120), Component: IntroScene },
  { id: 'flow', frames: FLOW_FRAMES, Component: FlowScene },
  { id: 'result', frames: fit('tamu', 180), Component: ResultScene },
  { id: 'outro', frames: fit('penutup', 160, 36), Component: OutroScene },
]

export const TUTORIAL_DURATION = SCENES.reduce((sum, s) => sum + s.frames, 0) - T * (SCENES.length - 1)

const [, flowStart, resultStart, outroStart] = SCENES.map((_, i) => SCENES.slice(0, i).reduce((sum, s) => sum + s.frames - T, 0))

/** Kapan tiap rekaman narasi diputar */
const VOICE: { id: keyof typeof NARRATION; from: number }[] = [
  { id: 'intro', from: LEAD },
  ...STEPS.map((step) => ({ id: step, from: flowStart + STARTS[FLOW.findIndex((s) => s.step === step)] + LEAD })),
  { id: 'tamu', from: resultStart + T },
  { id: 'penutup', from: outroStart + T },
]

/** Musik mengecil selama narator bicara */
const musicVolume = (frame: number) =>
  0.16 +
  0.5 * Math.min(...VOICE.map(({ id, from }) => interpolate(frame, [from - 10, from, from + spoken(id), from + spoken(id) + 14], [1, 0, 0, 1], clamp)))

/** Video tutorial landscape: daftar → data → template → fitur → desain → bayar → terbit */
export function TutorialVideo() {
  return (
    <AbsoluteFill style={{ backgroundColor: C.cream, fontFamily: FONT }}>
      <Audio src={staticFile('tutorial/musik.mp3')} volume={musicVolume} />
      {VOICE.map(({ id, from }) => (
        <Sequence key={id} from={from} layout="none">
          <Audio src={staticFile(`tutorial/narasi/${id}.mp3`)} />
        </Sequence>
      ))}
      <TransitionSeries>
        {SCENES.flatMap(({ id, frames, Component }, i) => [
          ...(i > 0 ? [<TransitionSeries.Transition key={`${id}-t`} presentation={fade()} timing={linearTiming({ durationInFrames: T })} />] : []),
          <TransitionSeries.Sequence key={id} durationInFrames={frames}>
            <Component />
          </TransitionSeries.Sequence>,
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
