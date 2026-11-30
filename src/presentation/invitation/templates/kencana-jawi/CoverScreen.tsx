'use client'
/**
 * Kencana Jawi CoverScreen — layar pembuka fullscreen dengan gunungan, nama mempelai
 * dan nama tamu. Tombol "Buka Undangan" membuka dua daun pintu (gebyok) ke samping,
 * melepas scroll-lock dan memicu musik (event 'invitation-opened').
 * CoverPanel diekspor terpisah agar bisa dipakai statis di editor template.
 */
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, kawungPattern, Gunungan, Divider, CornerOrnament, KJ_SERIF, KJ_SCRIPT, KJ_MUTED } from './shared'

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
  const label = (props.label as string) || 'The Wedding of'
  const greeting = (props.greeting as string) || 'Kepada Yth. Bapak/Ibu/Saudara/i'
  const buttonText = (props.buttonText as string) || 'Buka Undangan'
  const imageUrl = (props.imageUrl as string) || ''

  return (
    <div
      className={`relative flex flex-col items-center justify-center px-8 text-center overflow-hidden ${className}`}
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: KJ_SERIF, backgroundImage: kawungPattern(themeColor, 0.1) }}
    >
      {imageUrl && (
        <>
          <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: `url(${imageUrl})` }} />
          <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at center, ${bgColor}99 0%, ${bgColor} 75%)` }} />
        </>
      )}

      <CornerOrnament color={themeColor} className="absolute top-4 left-4 w-16 h-16 sm:w-20 sm:h-20" />
      <CornerOrnament color={themeColor} className="absolute top-4 right-4 w-16 h-16 sm:w-20 sm:h-20 rotate-90" />
      <CornerOrnament color={themeColor} className="absolute bottom-4 right-4 w-16 h-16 sm:w-20 sm:h-20 rotate-180" />
      <CornerOrnament color={themeColor} className="absolute bottom-4 left-4 w-16 h-16 sm:w-20 sm:h-20 -rotate-90" />

      <div className="relative z-10 flex flex-col items-center">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          <Gunungan color={themeColor} className="w-16 h-20 sm:w-20 sm:h-24 mb-5" />
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.8 }} className="text-xs uppercase tracking-[0.4em] mb-4" style={{ color: themeColor }}>
          {label}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-5xl sm:text-6xl leading-tight"
          style={{ fontFamily: KJ_SCRIPT, color: themeColor }}
        >
          {groomName} <span className="text-3xl sm:text-4xl align-middle" style={{ color: textColor }}>&amp;</span> {brideName}
        </motion.h1>

        <Divider color={themeColor} className="my-8" />

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mb-8">
          <p className="text-sm mb-2" style={{ color: KJ_MUTED }}>{greeting}</p>
          <p className="text-2xl font-semibold">{guestName || 'Tamu Undangan'}</p>
          <p className="text-xs italic mt-2" style={{ color: KJ_MUTED }}>Mohon maaf apabila ada kesalahan penulisan nama/gelar</p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpen}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-semibold tracking-[0.25em] uppercase"
          style={{ backgroundColor: themeColor, color: bgColor, boxShadow: `0 8px 30px -8px ${themeColor}99` }}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 8l9 6 9-6M3 8v10h18V8M3 8l9-5 9 5" strokeLinejoin="round" />
          </svg>
          {buttonText}
        </motion.button>
      </div>
    </div>
  )
}

/** Daun pintu bermotif untuk animasi pembuka */
function Door({ side, color, bg }: { side: 'left' | 'right'; color: string; bg: string }) {
  return (
    <motion.div
      initial={{ x: 0 }}
      animate={{ x: side === 'left' ? '-100%' : '100%' }}
      transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
      className={`absolute top-0 bottom-0 w-1/2 ${side === 'left' ? 'left-0' : 'right-0'}`}
      style={{
        backgroundColor: bg,
        backgroundImage: kawungPattern(color, 0.16),
        borderLeft: side === 'right' ? `1px solid ${color}` : undefined,
        borderRight: side === 'left' ? `1px solid ${color}` : undefined,
      }}
    >
      <div className={`absolute top-1/2 -translate-y-1/2 ${side === 'left' ? 'right-3' : 'left-3'} w-1.5 h-16 rounded-full`} style={{ backgroundColor: color }} />
    </motion.div>
  )
}

export function CoverScreen({ data, props, guestName }: SectionComponentProps) {
  const { themeColor, bgColor } = getColors(props)
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed')

  useEffect(() => {
    document.body.style.overflow = stage === 'open' ? 'unset' : 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [stage])

  const handleOpen = () => {
    setStage('opening')
    window.scrollTo({ top: 0 })
    window.dispatchEvent(new CustomEvent('invitation-opened'))
    setTimeout(() => setStage('open'), 1400)
  }

  if (stage === 'open') return null

  return (
    <div className="fixed inset-0 z-[9999]">
      <AnimatePresence>
        {stage === 'closed' && (
          <motion.div
            key="panel"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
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
      {stage === 'opening' && (
        <>
          <Door side="left" color={themeColor} bg={bgColor} />
          <Door side="right" color={themeColor} bg={bgColor} />
        </>
      )}
    </div>
  )
}
