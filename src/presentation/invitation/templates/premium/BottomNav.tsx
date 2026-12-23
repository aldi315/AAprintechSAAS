'use client'
/**
 * Premium BottomNav — bilah navigasi putih melayang di bawah layar
 * (Home, Couple, Event, Gallery, Wishes). Muncul setelah undangan dibuka;
 * menu aktif mengikuti section yang terlihat (atribut data-pm).
 */
import { useEffect, useState } from 'react'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { resolveStyle, navColorOf } from './shared'

const NAV: { key: string; label: string; icon: React.ReactNode }[] = [
  { key: 'home', label: 'Home', icon: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" /> },
  { key: 'couple', label: 'Couple', icon: <path d="M9 19s-6-3.8-6-8.5A3.5 3.5 0 019 8.3a3.5 3.5 0 016 2.2M15 21s-5-3.2-5-7a3 3 0 015-2.2 3 3 0 015 2.2c0 3.8-5 7-5 7z" /> },
  { key: 'event', label: 'Event', icon: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8 14h3v3H8z" /></> },
  { key: 'gallery', label: 'Gallery', icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></> },
  { key: 'wishes', label: 'Wishes', icon: <path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.6A8 8 0 1121 12zM9 11h6M9 14h4" /> },
]

export function BottomNavBar({ themeColor, fontFamily, active, onNav, fixed = true, keys, coupleLabel }: {
  themeColor: string
  fontFamily?: string
  active: string
  onNav: (key: string) => void
  fixed?: boolean
  keys?: string[] // menu yang ditampilkan (default semua)
  coupleLabel?: string // pengganti "Couple" untuk acara tanpa mempelai
}) {
  const items = keys ? NAV.filter((n) => keys.includes(n.key)) : NAV
  return (
    <nav
      className={`${fixed ? 'fixed inset-x-0 bottom-3 z-40' : 'relative py-3'} mx-auto w-[calc(100%-1.5rem)] max-w-sm`}
      style={{ fontFamily }}
      aria-label="Navigasi undangan"
    >
      <div className="grid rounded-xl bg-white px-1 py-2 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)]" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((n) => {
          const isActive = active === n.key
          return (
            <button
              key={n.key}
              type="button"
              onClick={() => onNav(n.key)}
              className="flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors"
              style={{ color: themeColor, backgroundColor: isActive ? `${themeColor}1A` : 'transparent' }}
              aria-current={isActive ? 'true' : undefined}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {n.key === 'couple' && coupleLabel ? <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></> : n.icon}
              </svg>
              <span className={`text-[11px] ${isActive ? 'font-bold' : 'font-semibold'}`}>{n.key === 'couple' && coupleLabel ? coupleLabel : n.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export function BottomNav({ props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font } = s
  const themeColor = navColorOf(s)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('home')
  const [keys, setKeys] = useState<string[]>()

  useEffect(() => {
    const onOpen = () => {
      // Sembunyikan menu untuk section yang tidak ada (mis. galeri pada tema tanpa foto)
      setKeys(NAV.filter((n) => n.key === 'home' || document.querySelector(`[data-pm="${n.key}"]`)).map((n) => n.key))
      setVisible(true)
    }
    window.addEventListener('invitation-opened', onOpen)
    return () => window.removeEventListener('invitation-opened', onOpen)
  }, [])

  // Tandai menu aktif sesuai section yang sedang terlihat
  useEffect(() => {
    if (!visible) return
    const els = NAV.map((n) => document.querySelector<HTMLElement>(`[data-pm="${n.key}"]`)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive((top.target as HTMLElement).dataset.pm ?? 'home')
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    const onScroll = () => { if (window.scrollY < 200) setActive('home') }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [visible])

  const onNav = (key: string) => {
    setActive(key)
    if (key === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const el = document.querySelector<HTMLElement>(`[data-pm="${key}"]`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
  }

  if (!visible) return null

  return (
    <>
      {/* Ruang kosong agar footer tidak tertutup bilah navigasi */}
      <div className="h-24" style={{ backgroundColor: c.dark }} aria-hidden />
      <BottomNavBar themeColor={themeColor} fontFamily={font.body} active={active} onNav={onNav} keys={keys} coupleLabel={(props.coupleLabel as string) || undefined} />
    </>
  )
}
