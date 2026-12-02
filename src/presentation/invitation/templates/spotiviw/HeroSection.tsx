'use client'
/**
 * Spotiviw HeroSection — layar "Now Playing": sampul besar, judul lagu, nama mempelai,
 * progress bar & kontrol pemutar (tombol play mengendalikan musik undangan),
 * lalu judul album, pil "Coming soon" dan hitung mundur ke acara pertama.
 */
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import {
  getColors, nickname, formatDate, Icon, SpotiviwSection, SV_MUTED, SV_SURFACE_2,
  SV_TOGGLE_EVENT, SV_STATE_EVENT,
} from './shared'

type MusicState = { playing: boolean; current: number; duration: number }

const mmss = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '00:00'
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** Status pemutar dari MiniPlayer (sumber audio tunggal) */
export function useMusicState() {
  const [state, setState] = useState<MusicState>({ playing: false, current: 0, duration: 0 })
  useEffect(() => {
    const on = (e: Event) => setState((e as CustomEvent<MusicState>).detail)
    window.addEventListener(SV_STATE_EVENT, on)
    return () => window.removeEventListener(SV_STATE_EVENT, on)
  }, [])
  return state
}

function Countdown({ target, themeColor, doneText }: { target: string | null; themeColor: string; doneText: string }) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    const tick = () => setLeft(Math.max(0, new Date(target).getTime() - Date.now()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [target])

  const parts = [
    { label: 'Days', v: left === null ? 0 : Math.floor(left / 86_400_000) },
    { label: 'Hours', v: left === null ? 0 : Math.floor(left / 3_600_000) % 24 },
    { label: 'Minutes', v: left === null ? 0 : Math.floor(left / 60_000) % 60 },
    { label: 'Seconds', v: left === null ? 0 : Math.floor(left / 1000) % 60 },
  ]

  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {parts.map((p) => (
          <div key={p.label} className="rounded-xl py-3 text-center" style={{ backgroundColor: SV_SURFACE_2 }}>
            <p className="text-2xl font-extrabold tabular-nums">{String(p.v).padStart(2, '0')}</p>
            <p className="text-[11px] font-medium" style={{ color: SV_MUTED }}>{p.label}</p>
          </div>
        ))}
      </div>
      {left === 0 && (
        <p className="mt-3 text-center text-sm font-bold" style={{ color: themeColor }}>{doneText}</p>
      )}
    </div>
  )
}

export function HeroSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const groom = (props.groomName as string) || nickname(data.groomName)
  const bride = (props.brideName as string) || nickname(data.brideName)
  const songTitle = (props.songTitle as string) || 'Now Playing: Our Wedding Day'
  const albumTitle = (props.albumTitle as string) || `${groom} & ${bride}: A New Chapter`
  const doneText = (props.doneText as string) || 'Hari ini acara pernikahannya!'
  const cover = (props.imageUrl as string) || data.coverImage || data.gallery[0]?.url || ''
  const firstEvent = [...data.events].sort((a, b) => a.startTime.localeCompare(b.startTime))[0]
  const comingSoon = firstEvent
    ? `Coming soon on ${formatDate(firstEvent.startTime, data.timezone, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : 'Coming soon'

  const music = useMusicState()
  const [liked, setLiked] = useState(false)
  const pct = music.duration ? Math.min(100, (music.current / music.duration) * 100) : 0
  const toggle = () => window.dispatchEvent(new CustomEvent(SV_TOGGLE_EVENT))

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="home" className="pt-4">
      {/* Sampul "album" */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative aspect-square w-full overflow-hidden rounded-lg shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
        style={{ backgroundColor: SV_SURFACE_2 }}
      >
        {cover && (
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${cover})` }}
            animate={{ scale: music.playing ? 1.06 : 1 }}
            transition={{ duration: 8, ease: 'linear' }}
          />
        )}
      </motion.div>

      {/* Judul & artis */}
      <div className="mt-7 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{songTitle}</h1>
          <p className="mt-1 text-lg font-semibold" style={{ color: SV_MUTED }}>{groom} &amp; {bride}</p>
        </div>
        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-pressed={liked}
          aria-label="Suka"
          className="mt-1 shrink-0 transition-transform active:scale-90"
          style={{ color: liked ? themeColor : textColor }}
        >
          <Icon.heart className="size-7" filled={liked} />
        </button>
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="h-1 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, backgroundColor: textColor }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums" style={{ color: SV_MUTED }}>
          <span>{mmss(music.current)}</span>
          <span>{music.duration ? mmss(music.duration) : (props.duration as string) || '03:24'}</span>
        </div>
      </div>

      {/* Kontrol */}
      <div className="mt-2 flex items-center justify-between">
        <Icon.shuffle className="size-5" />
        <Icon.prev className="size-7" />
        <button
          type="button"
          onClick={toggle}
          aria-label={music.playing ? 'Jeda musik' : 'Putar musik'}
          className="flex size-16 items-center justify-center rounded-full transition-transform active:scale-95"
          style={{ backgroundColor: textColor, color: bgColor }}
        >
          {music.playing ? <Icon.pause className="size-7" /> : <Icon.play className="ml-1 size-7" />}
        </button>
        <Icon.next className="size-7" />
        <span style={{ color: themeColor }}><Icon.repeat className="size-5" /></span>
      </div>

      {/* Album & hitung mundur */}
      <h2 className="mt-12 text-[1.6rem] font-extrabold leading-tight tracking-tight">{albumTitle}</h2>
      <div
        className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full text-[11px] font-extrabold uppercase tracking-[0.16em]"
        style={{ backgroundColor: themeColor, color: '#0E0E0E' }}
      >
        <Icon.calendar className="size-4" />
        {comingSoon}
      </div>
      <div className="mt-4">
        <Countdown target={firstEvent?.startTime ?? null} themeColor={themeColor} doneText={doneText} />
      </div>
    </SpotiviwSection>
  )
}
