'use client'
/**
 * Nikahflix GiftSection — "Wedding Gift" dengan kartu rekening gelap & tombol salin.
 */
import { useState } from 'react'
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, NF_MUTED, NF_SURFACE } from './shared'

interface GiftAccount {
  bankName: string
  accountNumber: string
  accountName: string
}

export function GiftSection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Wedding Gift'
  const description = (props.description as string) || ''
  const accounts = (props.accounts as GiftAccount[]) || []

  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx)
      setTimeout(() => setCopiedIdx(null), 2000)
    }).catch(() => {})
  }

  return (
    <div className="w-full py-12 px-6" style={{ backgroundColor: bgColor, color: textColor }}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        <motion.h2 variants={fadeUp} className="text-3xl font-bold uppercase mb-3">{title}</motion.h2>
        {description && (
          <motion.p variants={fadeUp} className="text-sm leading-relaxed mb-6" style={{ color: '#D2D2D2' }}>{description}</motion.p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {accounts.map((acc, idx) => (
            <motion.div key={idx} variants={fadeUp} className="rounded-lg p-5 relative overflow-hidden" style={{ backgroundColor: NF_SURFACE }}>
              <span className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: themeColor }} />
              <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: themeColor }}>{acc.bankName}</p>
              <p className="text-xl font-mono tracking-wider mb-1">{acc.accountNumber}</p>
              <p className="text-sm mb-4" style={{ color: NF_MUTED }}>a.n. {acc.accountName}</p>
              <button
                onClick={() => handleCopy(acc.accountNumber, idx)}
                className="w-full py-2.5 rounded text-[11px] font-bold uppercase tracking-[0.15em] text-white"
                style={{ backgroundColor: themeColor }}
              >
                {copiedIdx === idx ? '✓ Tersalin' : 'Copy Rekening'}
              </button>
            </motion.div>
          ))}
        </div>
      </FadeInView>
    </div>
  )
}
