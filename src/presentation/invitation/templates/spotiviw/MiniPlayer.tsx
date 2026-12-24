'use client'
/**
 * Spotiviw MiniPlayer — satu-satunya sumber audio template ini.
 * Bilah "sedang diputar" yang menempel di bawah layar + navigasi bawah (Home, Couple,
 * Event, Gift, Wish). Musik mulai saat undangan dibuka (event 'invitation-opened'),
 * bisa dikendalikan dari tombol play di Hero (event SV_TOGGLE_EVENT), dan menyiarkan
 * statusnya (SV_STATE_EVENT) agar progress bar di Hero ikut bergerak.
 */
import { useEffect, useRef, useState } from 'react'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, Icon, Equalizer, SV_FONT, SV_MUTED, SV_TOGGLE_EVENT, SV_STATE_EVENT } from './shared'

const NAV = [
  { key: 'home', label: 'Home', icon: Icon.home },
  { key: 'couple', label: 'Couple', icon: Icon.users },
  { key: 'event', label: 'Event', icon: Icon.calendar },
  { key: 'gift', label: 'Gift', icon: Icon.gift },
  { key: 'wish', label: 'Wish', icon: Icon.chat },
]

export function MiniPlayerBar({
  props,
  title,
  artist,
  cover,
  playing,
  pct,
  onToggle,
  active,
  onNav,
  fixed = true,
}: {
  props: SectionComponentProps['props']
  title: string
  artist: string
  cover: string
  playing: boolean
  pct: number
  onToggle?: () => void
  active?: string
  onNav?: (key: string) => void
  fixed?: boolean
}) {
  const { themeColor } = getColors(props)
  return (
    <div className={`${fixed ? 'fixed inset-x-0 bottom-0 z-40' : 'relative'} mx-auto w-full max-w-md px-2 pb-[env(safe-area-inset-bottom)]`} style={{ fontFamily: SV_FONT }}>
      {/* Bilah sedang diputar */}
      <div className="relative overflow-hidden rounded-lg px-2 py-2 shadow-[0_-8px_30px_rgba(0,0,0,0.6)]" style={{ background: 'linear-gradient(90deg, #5B1546 0%, #3A1030 100%)' }}>
        <div className="flex items-center gap-3">
          <span className="size-10 shrink-0 rounded bg-white/10 bg-cover bg-center" style={{ backgroundImage: cover ? `url(${cover})` : undefined }} />
          <div className="min-w-0 flex-1 text-white">
            <p className="truncate text-sm font-bold">{title}</p>
            <p className="flex items-center gap-1.5 truncate text-xs text-white/70">
              <Equalizer color={themeColor} playing={playing} />
              {artist}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-label={playing ? 'Jeda musik' : 'Putar musik'}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-90"
          >
            {playing ? <Icon.pause className="size-6" /> : <Icon.play className="size-6" />}
          </button>
        </div>
        <div className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Navigasi bawah */}
      <nav className="flex items-stretch justify-around bg-gradient-to-t from-black via-black/95 to-black/70 pb-2 pt-2.5" aria-label="Navigasi undangan">
        {NAV.map((n) => {
          const on = active === n.key
          return (
            <button
              key={n.key}
              type="button"
              onClick={() => onNav?.(n.key)}
              className="flex flex-1 flex-col items-center gap-1 text-[10.5px] font-semibold transition-colors"
              style={{ color: on ? '#FFFFFF' : SV_MUTED }}
              aria-current={on ? 'true' : undefined}
            >
              <n.icon className="size-[22px]" />
              {n.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export function MiniPlayer({ data, props }: SectionComponentProps) {
  const musicUrl = (props.musicUrl as string) || data.musicUrl || ''
  const title = (props.title as string) || `The Wedding of ${nickname(data.groomName)} & ${nickname(data.brideName)}`
  const artist = (props.artist as string) || `${nickname(data.groomName)} & ${nickname(data.brideName)}`
  const cover = (props.imageUrl as string) || data.coverImage || data.gallery[0]?.url || ''

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [pct, setPct] = useState(0)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('home')

  // Audio + kendali dari luar
  useEffect(() => {
    const audio = musicUrl ? new Audio(musicUrl) : null
    if (audio) audio.loop = true
    audioRef.current = audio

    const broadcast = () => {
      const a = audioRef.current
      window.dispatchEvent(new CustomEvent(SV_STATE_EVENT, {
        detail: { playing: !!a && !a.paused, current: a?.currentTime ?? 0, duration: a?.duration || 0 },
      }))
      if (a?.duration) setPct((a.currentTime / a.duration) * 100)
    }
    const play = () => audio?.play().then(() => { setPlaying(true); broadcast() }).catch(() => {})
    const pause = () => { audio?.pause(); setPlaying(false); broadcast() }

    const onOpen = (e: Event) => {
      setVisible(true)
      // silent: sampul dilepas oleh editor, bukan dibuka tamu
      if (!(e as CustomEvent).detail?.silent && localStorage.getItem('invit-music-enabled') !== 'false') play()
    }
    const onToggle = () => {
      if (!audio) return
      if (audio.paused) { localStorage.setItem('invit-music-enabled', 'true'); play() }
      else { localStorage.setItem('invit-music-enabled', 'false'); pause() }
    }

    audio?.addEventListener('timeupdate', broadcast)
    audio?.addEventListener('loadedmetadata', broadcast)
    window.addEventListener('invitation-opened', onOpen)
    window.addEventListener(SV_TOGGLE_EVENT, onToggle)
    return () => {
      audio?.pause()
      audio?.removeEventListener('timeupdate', broadcast)
      audio?.removeEventListener('loadedmetadata', broadcast)
      window.removeEventListener('invitation-opened', onOpen)
      window.removeEventListener(SV_TOGGLE_EVENT, onToggle)
    }
  }, [musicUrl])

  // Tandai menu aktif sesuai section yang sedang terlihat
  useEffect(() => {
    const els = NAV.map((n) => document.querySelector<HTMLElement>(`[data-sv="${n.key}"]`)).filter((e): e is HTMLElement => !!e)
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive((top.target as HTMLElement).dataset.sv ?? 'home')
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const onNav = (key: string) => {
    const el = document.querySelector<HTMLElement>(`[data-sv="${key}"]`)
    if (!el) return
    setActive(key)
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
  }

  if (!visible) return null

  return (
    <>
      {/* Ruang kosong agar konten terakhir tidak tertutup bilah */}
      <div className="h-36" style={{ backgroundColor: getColors(props).bgColor }} aria-hidden />
      <MiniPlayerBar
        props={props}
        title={title}
        artist={artist}
        cover={cover}
        playing={playing}
        pct={pct}
        onToggle={() => window.dispatchEvent(new CustomEvent(SV_TOGGLE_EVENT))}
        active={active}
        onNav={onNav}
      />
    </>
  )
}
