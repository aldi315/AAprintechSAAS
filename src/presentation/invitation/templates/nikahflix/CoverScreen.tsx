'use client'
/**
 * Nikahflix CoverScreen — layar "Siapa yang Menikah?" ala pemilih profil.
 * Overlay fullscreen dengan scroll-lock; tombol membuka undangan & memicu musik.
 * CoverPanel diekspor terpisah agar bisa dipakai statis di editor template.
 */
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, NikahflixLogo } from './shared'

function ProfileTile({ name, color, imageUrl, delay }: { name: string; color: string; imageUrl?: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.8 }}
      className="flex flex-col items-center gap-3"
    >
      <div
        className="w-24 h-24 sm:w-32 sm:h-32 rounded-md overflow-hidden relative flex items-center justify-center shadow-xl"
        style={{ background: imageUrl ? undefined : `linear-gradient(180deg, ${color}, ${color}CC)` }}
      >
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <svg viewBox="0 0 100 100" className="w-3/4 h-3/4" aria-hidden>
            <circle cx="30" cy="38" r="6" fill="#fff" />
            <circle cx="70" cy="38" r="6" fill="#fff" />
            <path d="M22 60 Q50 85 78 60" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <p className="text-lg sm:text-2xl font-semibold text-white/80">{name}</p>
    </motion.div>
  )
}

interface CoverPanelProps {
  props: SectionComponentProps['props']
  groomName: string
  brideName: string
  guestName?: string
  onOpen?: () => void
  className?: string
}

export function CoverPanel({ props, groomName, brideName, guestName, onOpen, className = '' }: CoverPanelProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const logoText = (props.logoText as string) || 'NIKAHFLIX'
  const title = (props.title as string) || 'Siapa yang Menikah?'
  const groomImage = (props.groomImage as string) || undefined
  const brideImage = (props.brideImage as string) || undefined
  const inviteLabel = (props.inviteLabel as string) || 'Special invite to :'
  const buttonText = (props.buttonText as string) || 'Buka Undangan'

  return (
    <div
      className={`flex flex-col items-center justify-center px-6 text-center ${className}`}
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
        <NikahflixLogo text={logoText} color={themeColor} className="text-5xl sm:text-6xl" />
      </motion.div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-3 mb-10 text-sm sm:text-base">
        {title}
      </motion.p>

      <div className="flex items-start justify-center gap-8 sm:gap-12 mb-10">
        <ProfileTile name={groomName} color={themeColor} imageUrl={groomImage} delay={0.5} />
        <ProfileTile name={brideName} color="#F5A623" imageUrl={brideImage} delay={0.7} />
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mb-8">
        <p className="text-xs tracking-[0.25em] uppercase mb-2 opacity-90">{inviteLabel}</p>
        <p className="text-2xl font-medium" style={{ color: themeColor }}>{guestName || 'Tamu Undangan'}</p>
        <p className="text-xs tracking-widest mt-1 opacity-80">Di tempat</p>
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={onOpen}
        className="px-8 py-3 rounded text-xs font-semibold tracking-[0.2em] uppercase border"
        style={{ borderColor: themeColor, backgroundColor: `${themeColor}33`, color: textColor }}
      >
        ▶&nbsp;&nbsp;{buttonText}
      </motion.button>
    </div>
  )
}

export function CoverScreen({ data, props, guestName }: SectionComponentProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'unset' : 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleOpen = () => {
    setIsAnimating(true)
    window.dispatchEvent(new CustomEvent('invitation-opened'))
    setTimeout(() => setIsOpen(true), 900)
  }

  if (isOpen) return null

  return (
    <AnimatePresence>
      {!isAnimating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999]"
        >
          <CoverPanel
            props={props}
            groomName={(props.groomName as string) || nickname(data.groomName)}
            brideName={(props.brideName as string) || nickname(data.brideName)}
            guestName={guestName}
            onOpen={handleOpen}
            className="w-full h-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
