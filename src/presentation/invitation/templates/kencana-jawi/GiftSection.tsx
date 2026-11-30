'use client'
/**
 * Kencana Jawi GiftSection — amplop digital: tombol membuka daftar rekening
 * (dengan salin nomor) dan alamat kirim kado opsional.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, KencanaSection, SectionHeading, kawungPattern, KJ_SURFACE, KJ_MUTED } from './shared'

interface GiftAccount {
  bankName: string
  accountNumber: string
  accountName: string
}

function CopyButton({ text, themeColor }: { text: string; themeColor: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 px-5 py-2 rounded-full border text-[11px] font-semibold uppercase tracking-[0.18em]"
      style={{ borderColor: themeColor, color: themeColor }}
    >
      {copied ? '✓ Tersalin' : 'Salin'}
    </button>
  )
}

export function GiftSection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Amplop Digital'
  const description = (props.description as string) || ''
  const buttonText = (props.buttonText as string) || 'Kirim Hadiah'
  const accounts = ((props.accounts as GiftAccount[]) || []).filter((a) => a.accountNumber)
  const giftAddress = (props.giftAddress as string) || ''
  const giftRecipient = (props.giftRecipient as string) || ''

  const [open, setOpen] = useState(false)

  if (accounts.length === 0 && !giftAddress) return null

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto text-center">
        <SectionHeading eyebrow="Tanda Kasih" title={title} color={themeColor} />
        {description && <motion.p variants={fadeUp} className="leading-relaxed mb-8" style={{ color: KJ_MUTED }}>{description}</motion.p>}

        <motion.button
          variants={fadeUp}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.25em]"
          style={{ backgroundColor: themeColor, color: bgColor }}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="3" y="8" width="18" height="13" rx="1" />
            <path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z" />
          </svg>
          {open ? 'Tutup' : buttonText}
        </motion.button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="grid gap-4 pt-8 sm:grid-cols-2">
                {accounts.map((acc, idx) => (
                  <div
                    key={idx}
                    className="relative rounded-2xl border p-6 text-left overflow-hidden"
                    style={{ backgroundColor: KJ_SURFACE, borderColor: `${themeColor}66`, backgroundImage: kawungPattern(themeColor, 0.06) }}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <span className="w-9 h-7 rounded-md" style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}88)` }} aria-hidden />
                      <span className="text-base font-bold uppercase tracking-[0.2em]" style={{ color: themeColor }}>{acc.bankName}</span>
                    </div>
                    <p className="text-xl font-mono tracking-wider mb-1">{acc.accountNumber}</p>
                    <p className="text-sm mb-5" style={{ color: KJ_MUTED }}>a.n. {acc.accountName}</p>
                    <CopyButton text={acc.accountNumber} themeColor={themeColor} />
                  </div>
                ))}

                {giftAddress && (
                  <div className="rounded-2xl border p-6 text-left sm:col-span-2" style={{ backgroundColor: KJ_SURFACE, borderColor: `${themeColor}66` }}>
                    <p className="text-[11px] uppercase tracking-[0.3em] mb-2" style={{ color: themeColor }}>Kirim Kado</p>
                    {giftRecipient && <p className="font-semibold mb-1">{giftRecipient}</p>}
                    <p className="text-sm leading-relaxed whitespace-pre-line mb-5" style={{ color: KJ_MUTED }}>{giftAddress}</p>
                    <CopyButton text={[giftRecipient, giftAddress].filter(Boolean).join('\n')} themeColor={themeColor} />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </FadeInView>
    </KencanaSection>
  )
}
