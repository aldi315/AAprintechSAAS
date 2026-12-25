import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, GUEST, PRICE_FROM, PRICE_QR, PRICE_SELFIE, SITE, TEMPLATE_COUNT, WALL, shot } from './data'
import { Chip, Cover, Heading, Phone, Rise, Screen, fill, useEnter } from './ui'

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/** 1. Pembuka. Teksnya sudah terlihat di frame pertama karena dipakai sebagai gambar status. */
export function HookScene() {
  const frame = useCurrentFrame()
  const pop = useEnter(0, 11)
  const spread = 0.65 + useEnter(8, 18) * 0.35
  const float = Math.sin(frame / 18) * 10
  const side = (dir: -1 | 1) => ({
    position: 'absolute' as const,
    left: 540 - 190 + dir * 285 * spread,
    top: 830 - float,
    transform: `rotate(${dir * 11 * spread}deg) scale(0.92)`,
  })

  return (
    <Screen>
      <div style={{ position: 'absolute', top: 210, left: 60, right: 60, textAlign: 'center', transform: `scale(${0.94 + pop * 0.06})` }}>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>Mau nikah?</div>
        <div style={{ marginTop: 34, fontSize: 58, fontWeight: 700, lineHeight: 1.3 }}>
          Undangannya tinggal
          <br />
          <span style={{ backgroundColor: C.gold, padding: '2px 18px', borderRadius: 14 }}>kirim lewat chat</span>
        </div>
      </div>
      <div style={side(-1)}>
        <Cover src={shot('adat-jawa-cover')} width={380} />
      </div>
      <div style={side(1)}>
        <Cover src={shot('floral-05-cover')} width={380} />
      </div>
      <div style={{ position: 'absolute', left: 540 - 225, top: 750 + float + (1 - pop) * 60 }}>
        <Cover src={shot('adat-minang-cover')} width={450} />
      </div>
    </Screen>
  )
}

/** 2. Tautan bernama: pesan terkirim, lalu nama tamu tampil di sampul. */
export function GuestLinkScene() {
  const frame = useCurrentFrame()
  const bubble = useEnter(16)
  const phone = useEnter(50, 200)
  const zoom = interpolate(frame, [88, 115], [0, 1], clamp)

  return (
    <Screen>
      <Heading title={<>Setiap tamu punya<br />link sendiri</>} />
      <div
        style={{
          position: 'absolute',
          top: 440,
          right: 70,
          width: 800,
          padding: '34px 40px',
          borderRadius: '36px 8px 36px 36px',
          backgroundColor: '#DCF5C9',
          color: '#1F2A14',
          fontSize: 34,
          lineHeight: 1.45,
          boxShadow: '0 24px 50px -28px rgba(58,37,8,0.6)',
          transformOrigin: '100% 0%',
          transform: `scale(${bubble})`,
        }}
      >
        Halo <b>{GUEST}</b>, kami mengundang Anda ke pernikahan kami:
        <div style={{ marginTop: 14, color: '#1A5FB4', fontWeight: 700, fontSize: 31, lineHeight: 1.4 }}>
          {SITE}/invitation/
          <br />
          andy-fauziah?to=Budi+Santoso
        </div>
      </div>

      <div style={{ position: 'absolute', left: 540 - 230, top: 740 + (1 - phone) * 1200, transform: `scale(${1 + zoom * 0.06})`, transformOrigin: '50% 45%' }}>
        <Phone width={460}>
          <Img src={shot('adat-minang-cover-hd')} style={fill} />
          {/* Penanda nama tamu pada sampul */}
          <div
            style={{
              position: 'absolute',
              boxSizing: 'border-box',
              left: '25%',
              right: '25%',
              top: '60.4%',
              height: '5.2%',
              border: '7px solid #FFF3CF',
              borderRadius: 999,
              boxShadow: '0 0 40px 8px rgba(255,214,90,0.85)',
              opacity: zoom,
              transform: `scale(${1.5 - zoom * 0.5})`,
            }}
          />
        </Phone>
      </div>

      <Rise delay={100} style={{ position: 'absolute', left: 0, right: 0, top: 1610, textAlign: 'center' }}>
        <Chip style={{ backgroundColor: C.brown, color: '#fff' }}>Nama tamu tampil di sampul ✨</Chip>
      </Rise>
    </Screen>
  )
}

/** 3. Dinding template yang bergerak berlawanan arah. */
export function TemplatesScene() {
  const frame = useCurrentFrame()
  const count = Math.round(interpolate(frame, [6, 48], [0, TEMPLATE_COUNT], clamp))
  const tile = 340
  const step = (tile * 844) / 390 + 30

  return (
    <Screen dark>
      <AbsoluteFill style={{ transform: 'rotate(-7deg) scale(1.12)' }}>
        {WALL.map((column, i) => {
          const travel = frame * 4.2
          const y = i === 1 ? -step * 2.6 + travel : -step * 0.2 - travel
          return (
            <div key={i} style={{ position: 'absolute', left: 4 + i * (tile + 26), top: 420 + y }}>
              {column.map((src, n) => (
                <Img key={n} src={src} style={{ display: 'block', width: tile, height: step - 30, marginBottom: 30, borderRadius: 34, objectFit: 'cover' }} />
              ))}
            </div>
          )
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #1A1006 0%, rgba(26,16,6,0.96) 24%, rgba(26,16,6,0) 45%, rgba(26,16,6,0) 66%, rgba(26,16,6,0.95) 77%)' }} />
      <Heading
        dark
        title={
          <>
            <span style={{ display: 'block', fontSize: 190, color: C.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
            pilihan template
          </>
        }
      />
      <Rise delay={30} style={{ position: 'absolute', left: 60, right: 60, top: 1500, textAlign: 'center', fontSize: 42, fontWeight: 700, lineHeight: 1.6, color: C.soft }}>
        Adat · Luxury · Floral · Minimalis
        <br />
        Khitanan · Aqiqah · Ulang Tahun
      </Rise>
    </Screen>
  )
}

const PAGES = ['adat-minang-isi1-hd', 'adat-minang-isi3-hd', 'premium-01-isi3-hd']
const PAGE_AT = [0, 52, 100]
const FEATURE_CHIPS = [
  { label: '👰 Profil mempelai', left: 40, top: 910, delay: 16 },
  { label: '⏳ Hitung mundur', left: 690, top: 800, delay: 56 },
  { label: '📍 Peta lokasi', left: 50, top: 1160, delay: 74 },
  { label: '🖼️ Galeri foto', left: 730, top: 1230, delay: 104 },
  { label: '🎵 Musik', left: 100, top: 1430, delay: 118 },
]

/** 4. Isi undangan. */
export function ContentScene() {
  const frame = useCurrentFrame()
  const enter = useEnter(2, 200)

  return (
    <Screen>
      <Heading title={<>Lengkap dalam<br />satu link</>} />
      <div style={{ position: 'absolute', left: 540 - 270, top: 530 + (1 - enter) * 500 }}>
        <Phone width={540}>
          {PAGES.map((page, i) => {
            const p = i === 0 ? 1 : interpolate(frame, [PAGE_AT[i], PAGE_AT[i] + 14], [0, 1], clamp)
            const drift = interpolate(frame - PAGE_AT[i], [0, 60], [0, -18], clamp)
            return <Img key={page} src={shot(page)} style={{ ...fill, opacity: p, transform: `translateY(${(1 - p) * 140 + drift}px) scale(1.04)` }} />
          })}
        </Phone>
      </div>
      {FEATURE_CHIPS.map((c) => (
        <Rise key={c.label} delay={c.delay} distance={40} style={{ position: 'absolute', left: c.left, top: c.top }}>
          <Chip>{c.label}</Chip>
        </Rise>
      ))}
    </Screen>
  )
}

const REPLIES = [
  { name: 'Budi Santoso', status: 'Hadir · 2 orang', color: C.green },
  { name: 'Keluarga Wiranata', status: 'Hadir · 4 orang', color: C.green },
  { name: 'Sari Lestari', status: 'Titip doa', color: '#9A4B3C' },
]

/** 5. RSVP dan fitur tambahan. Angkanya contoh. */
export function RsvpScene() {
  const frame = useCurrentFrame()
  const t = interpolate(frame, [18, 70], [0, 1], clamp)
  const stats = [
    { label: 'Hadir', value: 182, color: C.brown },
    { label: 'Tidak hadir', value: 24, color: C.gold },
    { label: 'Belum', value: 58, color: '#D9CBA0' },
  ]
  const total = stats.reduce((sum, s) => sum + s.value, 0)

  return (
    <Screen>
      <Heading title={<>RSVP & ucapan<br />masuk otomatis</>} sub="Tahu siapa yang datang, tanpa catat manual." />
      <Rise delay={8} style={{ position: 'absolute', left: 80, right: 80, top: 560, padding: '48px 52px', borderRadius: 48, backgroundColor: '#fff', boxShadow: '0 45px 80px -45px rgba(58,37,8,0.55)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 46, fontWeight: 800 }}>Andy & Fauziah</span>
          <span style={{ fontSize: 28, color: C.body }}>contoh dashboard</span>
        </div>
        <div style={{ display: 'flex', height: 26, marginTop: 36, borderRadius: 999, overflow: 'hidden', backgroundColor: '#F6EBC8' }}>
          {stats.slice(0, 2).map((s) => (
            <div key={s.label} style={{ width: `${(s.value / total) * 100 * t}%`, backgroundColor: s.color }} />
          ))}
        </div>
        <div style={{ display: 'flex', marginTop: 34 }}>
          {stats.map((s) => (
            <div key={s.label} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, color: C.body }}>
                <span style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: s.color }} />
                {s.label}
              </div>
              <div style={{ marginTop: 6, fontSize: 78, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{Math.round(s.value * t)}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 30, borderTop: '2px solid rgba(58,37,8,0.1)' }}>
          {REPLIES.map((r, i) => (
            <Rise key={r.name} delay={40 + i * 18} distance={30} style={{ display: 'flex', justifyContent: 'space-between', padding: '28px 0', fontSize: 36, borderBottom: i < REPLIES.length - 1 ? '2px solid rgba(58,37,8,0.08)' : 'none' }}>
              <span style={{ fontWeight: 700 }}>{r.name}</span>
              <span style={{ fontWeight: 700, color: r.color }}>{r.status}</span>
            </Rise>
          ))}
        </div>
      </Rise>

      <div style={{ position: 'absolute', left: 80, right: 80, top: 1340 }}>
        <Rise delay={80} style={{ fontSize: 34, fontWeight: 700, textAlign: 'center', color: C.body }}>
          Bisa ditambah:
        </Rise>
        {[
          { label: '🎟️ QR Check-in tamu', price: PRICE_QR },
          { label: '📸 Filter Selfie', price: PRICE_SELFIE },
        ].map((f, i) => (
          <Rise key={f.label} delay={88 + i * 10} style={{ marginTop: 22, display: 'flex', justifyContent: 'space-between', padding: '28px 40px', borderRadius: 32, backgroundColor: C.brown, color: '#fff', fontSize: 38, fontWeight: 700 }}>
            <span>{f.label}</span>
            <span style={{ color: C.gold }}>+{rupiah(f.price)}</span>
          </Rise>
        ))}
      </div>
    </Screen>
  )
}

const POINTS = ['Tamu tanpa batas', 'Buat & edit gratis', 'Bayar saat siap terbit']

/** 6. Harga dan ajakan. */
export function CtaScene() {
  const frame = useCurrentFrame()
  const price = useEnter(10, 11)
  const button = useEnter(58, 11)
  const pulse = 1 + Math.max(0, Math.sin((frame - 80) / 7)) * 0.025 * (frame > 80 ? 1 : 0)

  return (
    <Screen dark>
      <Rise delay={0} style={{ position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <Img src={staticFile('aaprintech-logo.webp')} style={{ width: 620 }} />
      </Rise>
      <div style={{ position: 'absolute', top: 390, left: 60, right: 60, textAlign: 'center' }}>
        <Rise delay={4} style={{ fontSize: 56, fontWeight: 800 }}>
          Undangan Digital
        </Rise>
        <Rise delay={8} style={{ marginTop: 50, fontSize: 40, color: C.soft }}>
          mulai dari
        </Rise>
        <div style={{ fontSize: 170, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.15, color: C.gold, transform: `scale(${price})` }}>{rupiah(PRICE_FROM)}</div>
        <Rise delay={18} style={{ fontSize: 40, color: C.soft }}>
          per undangan · sekali bayar
        </Rise>
      </div>

      <div style={{ position: 'absolute', top: 950, left: 200, right: 100 }}>
        {POINTS.map((point, i) => (
          <Rise key={point} delay={28 + i * 9} distance={30} style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 32, fontSize: 48, fontWeight: 700 }}>
            <span style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: C.gold, color: C.dark, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800 }}>✓</span>
            {point}
          </Rise>
        ))}
      </div>

      <div style={{ position: 'absolute', top: 1300, left: 70, right: 70, textAlign: 'center' }}>
        <div style={{ transform: `scale(${button * pulse})`, padding: '40px 20px', borderRadius: 999, background: 'linear-gradient(180deg, #F2CF2E, #D49B16)', color: '#24170A', fontSize: 54, fontWeight: 800, boxShadow: '0 30px 60px -25px rgba(226,178,28,0.8)' }}>
          {SITE}
        </div>
        <Rise delay={74} style={{ marginTop: 48, fontSize: 40, fontWeight: 500, lineHeight: 1.45, color: C.soft }}>
          Mau dibuatkan, terima beres?
          <br />
          <b style={{ color: '#fff' }}>Balas status ini</b> 💬
        </Rise>
      </div>
    </Screen>
  )
}
