'use client'
/**
 * Premium CoverScreen — layar pembuka dengan 6 gaya (sesuai preset):
 *  gradient  : foto penuh bergradasi warna ke bawah + kartu tamu kaca-buram
 *  dark      : foto penuh berlapis gelap, teks di tengah, garis tipis
 *  circle    : latar foto berwarna + foto bulat besar + tombol pil
 *  framed    : kartu foto berbingkai dengan panel putih untuk tombol
 *  editorial : latar terang, dua foto bertumpuk, nama kapital besar
 *  floral    : latar polos dengan rangkaian bunga atas-bawah
 * Saat dibuka layar bergeser ke atas lalu event 'invitation-opened' dikirim.
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { resolveStyle, nickname, formatDate, mainEvent, PButton, Icon, FloralCluster, type PremiumStyle, type Props } from './shared'
import type { CoverDecor } from './presets'

interface CoverPanelProps {
  props: Props
  groomName: string
  brideName: string
  dateText: string
  guestName?: string
  imageUrl: string
  secondImageUrl?: string
  onOpen?: () => void
  className?: string
}

function texts(props: Props) {
  return {
    label: (props.label as string) || 'The Wedding of',
    tagline: (props.tagline as string) ?? 'We Invited You To Celebrate Our Wedding',
    greeting: (props.greeting as string) || 'Kepada Yth: Bpk/Ibu/Saudara/i',
    note: (props.note as string) ?? '*) Mohon maaf apabila ada kesalahan penulisan nama/gelar',
    buttonText: (props.buttonText as string) || 'Buka Undangan',
  }
}

function Photo({ url, className = '' }: { url: string; className?: string }) {
  if (!url) return <div className={className} style={{ backgroundColor: '#5B4632' }} />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className={`object-cover ${className}`} />
}

function Names({ s, groom, bride, className = '', color }: { s: PremiumStyle; groom: string; bride: string; className?: string; color?: string }) {
  return (
    <h1
      className={`leading-tight ${s.preset.uppercaseNames ? 'uppercase' : ''} ${className}`}
      style={{ fontFamily: s.font.names, color, fontWeight: s.preset.titleWeight }}
    >
      {groom}{bride && <> &amp; {bride}</>}
    </h1>
  )
}

function GuestBlock({ s, t, guestName, light = true }: { s: PremiumStyle; t: ReturnType<typeof texts>; guestName?: string; light?: boolean }) {
  return (
    <>
      <p className="text-sm" style={{ fontFamily: s.font.body }}>{t.greeting}</p>
      <p className="text-xl mt-1 capitalize" style={{ fontFamily: s.font.title, color: light ? s.c.primary : undefined }}>{guestName || 'Tamu Undangan'}</p>
      {t.note && <p className="text-[11px] mt-3 opacity-80">{t.note}</p>}
    </>
  )
}

/** Kelas posisi untuk hiasan cover tema art (Luxury/Adat) */
const DECOR_POSITION: Record<CoverDecor['at'], string> = {
  top: 'top-0 left-1/2 -translate-x-1/2',
  bottom: 'bottom-0 left-1/2 -translate-x-1/2',
  center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  'top-left': 'top-0 left-0',
  'top-right': 'top-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'bottom-right': 'bottom-0 right-0',
  fill: 'inset-0 w-full h-full object-fill',
}

/** Geser hiasan sudut keluar layar sebagian (mis. mandala Bali terpotong di sudut) */
const DECOR_BLEED: Partial<Record<CoverDecor['at'], string>> = {
  'top-left': '-translate-x-1/3 -translate-y-1/3',
  'top-right': 'translate-x-1/3 -translate-y-1/3',
  'bottom-left': '-translate-x-1/3 translate-y-1/3',
  'bottom-right': 'translate-x-1/3 translate-y-1/3',
}

export function CoverPanel({ props, groomName, brideName, dateText, guestName, imageUrl, secondImageUrl, onOpen, className = '' }: CoverPanelProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const t = texts(props)
  const fade = (delay: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.8 } })
  const button = (
    <PButton s={s} onClick={onOpen} icon={Icon.envelope} className="mt-6 min-w-[220px]">{t.buttonText}</PButton>
  )

  if (preset.cover === 'editorial') {
    return (
      <div className={`relative overflow-hidden flex flex-col justify-center px-8 py-10 ${className}`} style={{ backgroundColor: c.bg, color: c.heading, fontFamily: font.body }}>
        <div className="relative h-[46%] min-h-[260px] mb-8">
          <motion.div {...fade(0.1)} className="absolute left-10 top-0 w-[58%] h-[62%] overflow-hidden rounded-tl-[40px] rounded-br-[40px] shadow-lg">
            <Photo url={imageUrl} className="w-full h-full" />
          </motion.div>
          <motion.div {...fade(0.3)} className="absolute right-0 bottom-0 w-[58%] h-[62%] overflow-hidden rounded-tl-[40px] rounded-br-[40px] shadow-lg">
            <Photo url={secondImageUrl || imageUrl} className="w-full h-full" />
          </motion.div>
          <p className="absolute left-0 top-6 text-lg leading-snug whitespace-pre-line" style={{ fontFamily: font.title }}>{dateText.split(' ').slice(1, 3).join('\n')}</p>
        </div>
        <span className="block h-12 w-px mb-4" style={{ backgroundColor: c.primary }} />
        <p className="italic text-base" style={{ fontFamily: font.eyebrow }}>{t.label}</p>
        <Names s={s} groom={groomName} bride={brideName} className="text-[42px] font-black" />
        <p className="text-sm mt-1 mb-5">{dateText}</p>
        <div className="text-sm mb-1 opacity-80">{t.greeting} <span className="font-bold">{guestName || 'Tamu Undangan'}</span></div>
        <div>
          <PButton s={s} onClick={onOpen} icon={Icon.envelope} variant="outline" className="mt-3">{t.buttonText}</PButton>
        </div>
      </div>
    )
  }

  if (preset.cover === 'floral') {
    return (
      <div className={`relative overflow-hidden flex flex-col items-center justify-center text-center px-6 py-12 ${className}`} style={{ backgroundColor: c.bg, color: c.text, fontFamily: font.body }}>
        <motion.div {...fade(0)}><FloralCluster color={c.heading} className="w-56 h-auto mb-6" /></motion.div>
        <motion.p {...fade(0.15)} className="text-2xl tracking-wide" style={{ fontFamily: font.eyebrow, color: c.heading }}>{t.label}</motion.p>
        <p className="text-sm tracking-[0.15em] mt-1 uppercase opacity-80">{dateText}</p>
        <motion.div {...fade(0.3)}>
          <Names s={s} groom={groomName} bride={brideName} className="text-[46px] my-4" color={c.primary} />
        </motion.div>
        {t.tagline && <p className="text-sm tracking-wide mb-3 opacity-80">{t.tagline}</p>}
        <div className="border-y py-2 px-6 mb-2" style={{ borderColor: c.heading }}>
          <p className="text-xs opacity-80">{t.greeting}</p>
          <p className="text-lg" style={{ color: c.heading }}>{guestName || 'Tamu Undangan'}</p>
        </div>
        {button}
        {t.note && <p className="text-[11px] mt-3 opacity-70">{t.note}</p>}
        <motion.div {...fade(0.5)}><FloralCluster color={c.heading} className="w-56 h-auto mt-8 rotate-180" /></motion.div>
      </div>
    )
  }

  if (preset.cover === 'circle') {
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ fontFamily: font.body }}>
        <Photo url={imageUrl} className="absolute inset-0 w-full h-full scale-110 blur-[2px]" />
        <div className="absolute inset-0" style={{ backgroundColor: `${c.overlay}B3` }} />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-6 py-12">
          <motion.div {...fade(0)} className="w-60 h-60 rounded-full overflow-hidden border-4 border-white/70 shadow-xl mb-6">
            <Photo url={imageUrl} className="w-full h-full" />
          </motion.div>
          <p className="text-lg" style={{ fontFamily: font.eyebrow }}>{t.label}</p>
          <Names s={s} groom={groomName} bride={brideName} className="text-[44px]" />
          <p className="text-sm font-semibold mt-1 mb-4">{dateText}</p>
          <GuestBlock s={s} t={t} guestName={guestName} light={false} />
          {t.tagline && <p className="text-sm mt-3">{t.tagline}</p>}
          {button}
        </div>
      </div>
    )
  }

  if (preset.cover === 'framed') {
    return (
      <div className={`relative overflow-hidden flex items-center justify-center p-5 ${className}`} style={{ backgroundColor: c.alt, fontFamily: font.body }}>
        <div className="w-full max-w-sm overflow-hidden shadow-2xl bg-white" style={{ borderRadius: preset.radius }}>
          <div className="relative aspect-[4/5]">
            <Photo url={imageUrl} className="absolute inset-0 w-full h-full" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${c.overlay}55, ${c.overlay}CC)` }} />
            <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-6">
              <p className="text-lg" style={{ fontFamily: font.eyebrow }}>{t.label}</p>
              <Names s={s} groom={groomName} bride={brideName} className="text-[40px] my-2" color="#F5D27A" />
              <p className="text-sm mb-5">{dateText}</p>
              <div className="rounded-md px-5 py-3 backdrop-blur-[2px]" style={{ backgroundColor: 'rgba(0,0,0,0.25)' }}>
                <p className="text-sm">{t.greeting}</p>
                <p className="text-xl" style={{ fontFamily: font.title, color: '#F5D27A' }}>{guestName || 'Tamu Undangan'}</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-6 text-center">
            <button type="button" onClick={onOpen} className="inline-flex items-center gap-3 text-lg" style={{ fontFamily: font.title, color: c.primary }}>
              {Icon.envelope}{t.buttonText}
            </button>
            {t.note && <p className="text-[11px] mt-2 text-neutral-500">{t.note}</p>}
          </div>
        </div>
      </div>
    )
  }

  if (preset.cover === 'art' && preset.art) {
    const art = preset.art
    const coverUrl = (props.artUrl as string) || art.cover
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: c.bg, fontFamily: font.body, color: art.coverText }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {coverUrl && <img src={coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        {art.coverTint && <div className="absolute inset-0" style={{ backgroundColor: art.coverTint }} />}
        {art.coverDecor?.map((d, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={d.src}
            alt=""
            className={`absolute pointer-events-none max-w-none ${DECOR_POSITION[d.at]} ${d.bleed ? DECOR_BLEED[d.at] ?? '' : ''}`}
            style={{ width: d.at === 'fill' ? undefined : d.width ?? '100%', opacity: d.opacity }}
          />
        ))}
        <div className="relative h-full flex flex-col items-center justify-center text-center px-6 py-16">
          {art.coverEmblem && (
            <motion.img {...fade(0)} src={art.coverEmblem.src} alt="" className="mb-5 h-auto" style={{ width: art.coverEmblem.width ?? '140px' }} />
          )}
          <motion.p {...fade(0)} className={`${t.label.length > 24 ? 'text-[26px] leading-tight max-w-[18rem]' : 'text-[13px] uppercase tracking-[0.12em]'}`} style={{ fontFamily: t.label.length > 24 ? font.eyebrow : font.title, color: t.label.length > 24 ? art.labelColor ?? c.primary : undefined }}>{t.label}</motion.p>
          <motion.div {...fade(0.3)}>
            <Names
              s={s}
              groom={groomName}
              bride={brideName}
              className={!brideName ? 'text-[clamp(38px,12vw,54px)] leading-[1.05] mt-3 mb-3 max-w-[20rem] mx-auto' : preset.uppercaseNames ? 'text-[clamp(44px,15vw,64px)] mt-3 mb-3 max-w-[18rem] mx-auto' : 'text-[clamp(40px,12vw,52px)] mt-3 mb-3 whitespace-nowrap'}
              color={art.namesColor}
            />
          </motion.div>
          {t.tagline && <p className="text-[11px] uppercase tracking-[0.12em] mb-8" style={{ fontFamily: font.title }}>{t.tagline}</p>}
          <motion.div {...fade(0.6)} className="w-full max-w-sm px-5 py-6 rounded-md" style={{ backgroundColor: art.card, color: art.cardText }}>
            <p className="text-[13px]" style={{ fontFamily: font.body }}>{t.greeting}</p>
            <p className="text-lg mt-2 capitalize" style={{ fontFamily: font.title, color: art.guestColor }}>{guestName || 'Tamu Undangan'}</p>
            {t.note && <p className="text-[12px] mt-3">{t.note}</p>}
            <PButton s={s} onClick={onOpen} icon={Icon.envelope} className="mt-6 min-w-[180px] !normal-case !tracking-normal !text-[12px] !font-normal">{t.buttonText}</PButton>
          </motion.div>
        </div>
      </div>
    )
  }

  if (preset.cover === 'dark') {
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ fontFamily: font.body }}>
        <Photo url={imageUrl} className="absolute inset-0 w-full h-full" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${c.overlay}99, ${c.overlay}CC 60%, ${c.overlay}F0)` }} />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-8 py-12">
          <motion.p {...fade(0)} className="text-sm uppercase tracking-[0.35em] mb-3">{t.label}</motion.p>
          <motion.div {...fade(0.2)}>
            <Names s={s} groom={groomName} bride={brideName} className="text-[46px]" />
          </motion.div>
          <p className="text-sm mt-2">{dateText}</p>
          <span className="block h-px w-28 bg-white/60 my-7" />
          <GuestBlock s={s} t={t} guestName={guestName} />
          {button}
        </div>
      </div>
    )
  }

  // gradient (default)
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ fontFamily: font.body }}>
      <Photo url={imageUrl} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.25) 30%, ${c.overlay}CC 70%, ${c.overlay}F2 100%)` }} />
      <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-6 py-16">
        <motion.p {...fade(0)} className="text-xl uppercase tracking-[0.08em]" style={{ fontFamily: font.title }}>{t.label}</motion.p>
        <span className="block h-px w-24 bg-white/80 my-5" />
        {t.tagline && <p className="text-sm" style={{ fontFamily: font.eyebrow }}>{t.tagline}</p>}
        <motion.div {...fade(0.4)}>
          <Names s={s} groom={groomName} bride={brideName} className="text-[clamp(28px,9vw,44px)] mt-2 mb-1 whitespace-nowrap" />
        </motion.div>
        {dateText && <p className="text-lg mb-7" style={{ fontFamily: font.eyebrow }}>{dateText}</p>}
        <motion.div {...fade(0.7)} className="w-full max-w-sm rounded-md border border-white/20 px-5 py-6 backdrop-blur-[2px]" style={{ backgroundColor: 'rgba(0,0,0,0.25)' }}>
          <GuestBlock s={s} t={t} guestName={guestName} light={false} />
          {button}
        </motion.div>
      </div>
    </div>
  )
}

export function CoverScreen({ data, props, guestName }: SectionComponentProps) {
  const [open, setOpen] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    document.body.style.overflow = gone ? 'unset' : 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [gone])

  const handleOpen = () => {
    setOpen(true)
    window.scrollTo({ top: 0 })
    window.dispatchEvent(new CustomEvent('invitation-opened'))
  }

  if (gone) return null

  const main = mainEvent(data)
  const dateText = (props.dateText as string) || (main ? formatDate(main.startTime, data.timezone) : '')
  const imageUrl = (props.imageUrl as string) || data.coverImage || data.gallery[0]?.url || ''
  const secondImageUrl = (props.secondImageUrl as string) || data.gallery[1]?.url || ''

  return (
    <AnimatePresence onExitComplete={() => setGone(true)}>
      {!open && (
        <motion.div key="cover" className="fixed inset-0 z-[9999]" exit={{ y: '-100%' }} transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}>
          <CoverPanel
            props={props}
            // Acara satu orang (brideName kosong) menampilkan nama lengkap
            groomName={(props.groomName as string) || (data.brideName.trim() ? nickname(data.groomName) : data.groomName)}
            brideName={(props.brideName as string) || nickname(data.brideName)}
            dateText={dateText}
            guestName={guestName}
            imageUrl={imageUrl}
            secondImageUrl={secondImageUrl}
            onOpen={handleOpen}
            className="w-full h-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
