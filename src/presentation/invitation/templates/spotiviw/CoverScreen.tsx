'use client'
/**
 * Spotiviw CoverScreen — layar pembuka bergaya "rilis playlist":
 * kolase foto bulat yang melayang, judul "Stream our love story", nama playlist,
 * tombol hijau "Open Invitation" dan nama tamu. Saat dibuka: layar memudar & memperbesar,
 * scroll-lock dilepas dan musik dipicu (event 'invitation-opened').
 * CoverPanel diekspor terpisah agar bisa dipakai statis di editor template.
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, photoPool, SpotiviwMark, Icon, SV_FONT, SV_MUTED } from './shared'

interface CoverPanelProps {
  props: SectionComponentProps['props']
  groomName: string
  brideName: string
  photos: string[]
  guestName?: string
  onOpen?: () => void
  className?: string
}

/** Posisi gelembung foto kolase (persen) — tersebar di tepi agar teks di tengah tetap terbaca */
const BUBBLES = [
  { x: 6, y: 4, s: 30 },
  { x: 64, y: 2, s: 34 },
  { x: -6, y: 32, s: 26 },
  { x: 78, y: 30, s: 28 },
  { x: 4, y: 64, s: 32 },
  { x: 70, y: 66, s: 30 },
  { x: 36, y: 84, s: 26 },
  { x: 40, y: -6, s: 22 },
]

export function CoverPanel({ props, groomName, brideName, photos, guestName, onOpen, className = '' }: CoverPanelProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const headline = (props.headline as string) || 'Stream our love story.'
  const playlistLabel = (props.playlistLabel as string) || 'on the special playlist:'
  const playlistName = (props.playlistName as string) || 'Forever Anthem.'
  const greeting = (props.greeting as string) || 'Dear'
  const buttonText = (props.buttonText as string) || 'Open Invitation'
  const pics = photos.length ? photos : []

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden px-6 text-center ${className}`}
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: SV_FONT }}
    >
      {/* Kolase foto bulat */}
      <div className="pointer-events-none absolute inset-0 mx-auto max-w-md" aria-hidden>
        {pics.length > 0 &&
          BUBBLES.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 0.55, scale: 1, y: [0, i % 2 ? 8 : -8, 0] }}
              transition={{
                opacity: { delay: 0.1 * i, duration: 0.8 },
                scale: { delay: 0.1 * i, duration: 0.8 },
                y: { duration: 6 + i, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="absolute aspect-square overflow-hidden rounded-full bg-cover bg-center"
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}%`, backgroundImage: `url(${pics[i % pics.length]})` }}
            />
          ))}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 70% 55% at 50% 45%, ${bgColor}F2 0%, ${bgColor}B3 55%, ${bgColor}33 100%)` }} />
      </div>

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <SpotiviwMark color={themeColor} className="mb-6 size-11" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.9 }}
          className="text-[2rem] font-extrabold leading-[1.1] tracking-tight"
        >
          {headline}
          <br />
          {groomName} &amp; {brideName}.
        </motion.h1>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="mt-5 text-sm" style={{ color: SV_MUTED }}>
          {playlistLabel}
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-[1.7rem] font-extrabold tracking-tight">
          {playlistName}
        </motion.p>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpen}
          className="mt-9 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-xs font-extrabold uppercase tracking-[0.18em]"
          style={{ backgroundColor: themeColor, color: '#0E0E0E', boxShadow: `0 10px 30px -10px ${themeColor}` }}
        >
          <Icon.play className="size-4" />
          {buttonText}
        </motion.button>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-8">
          <p className="text-sm" style={{ color: SV_MUTED }}>{greeting}</p>
          <p className="mt-1 text-lg font-bold" style={{ color: themeColor }}>{guestName || 'Tamu Undangan'}</p>
          <p className="mt-2 text-[11px]" style={{ color: SV_MUTED }}>Mohon maaf apabila ada kesalahan penulisan nama/gelar</p>
        </motion.div>
      </div>
    </div>
  )
}

export function CoverScreen({ data, props, guestName }: SectionComponentProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'unset' : 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [open])

  const handleOpen = () => {
    window.scrollTo({ top: 0 })
    window.dispatchEvent(new CustomEvent('invitation-opened'))
    setOpen(true)
  }

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          key="cover"
          className="fixed inset-0 z-[9999]"
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
        >
          <CoverPanel
            props={props}
            groomName={(props.groomName as string) || nickname(data.groomName)}
            brideName={(props.brideName as string) || nickname(data.brideName)}
            photos={photoPool(data, [props.imageUrl as string].filter(Boolean))}
            guestName={guestName}
            onOpen={handleOpen}
            className="h-full w-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
