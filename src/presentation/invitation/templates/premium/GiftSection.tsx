'use client'
/**
 * Premium GiftSection — kartu "Hadiah Pernikahan" di section gelap: teks pengantar,
 * alamat kirim kado, dan tombol "Lihat Rekening" yang membuka daftar rekening.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, PSection, PButton, Icon } from './shared'

interface GiftAccount {
  bankName: string
  accountNumber: string
  accountName: string
}

function CopyButton({ text, bg, fg, radius }: { text: string; bg: string; fg: string; radius: number }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }
  return (
    <button type="button" onClick={copy} className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em]" style={{ backgroundColor: bg, color: fg, borderRadius: radius }}>
      {copied ? '✓ Tersalin' : 'Salin'}
    </button>
  )
}

export function GiftSection({ props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const titleTop = (props.titleTop as string) ?? 'Hadiah'
  const title = (props.title as string) || 'Pernikahan'
  const description = (props.description as string) || ''
  const buttonText = (props.buttonText as string) || 'Lihat Rekening'
  const accounts = ((props.accounts as GiftAccount[]) || []).filter((a) => a.accountNumber)
  const giftAddress = (props.giftAddress as string) || ''
  const giftRecipient = (props.giftRecipient as string) || ''
  const [open, setOpen] = useState(false)

  if (accounts.length === 0 && !giftAddress) return null

  return (
    <PSection s={s} tone="dark" className="px-4 pt-0">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        <motion.div variants={fadeUp} className="border-t-2 px-5 py-10 text-center" style={{ borderColor: c.primary, backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: preset.radius }}>
          {titleTop && <p className="text-[30px] leading-none" style={{ fontFamily: font.eyebrow }}>{titleTop}</p>}
          <h2 className="text-[30px] leading-tight mb-5" style={{ fontFamily: font.title, color: c.primary, fontWeight: preset.titleWeight }}>{title}</h2>
          {description && <p className="text-sm leading-[1.9] mb-6 opacity-90">{description}</p>}

          {giftAddress && (
            <div className="mb-6">
              <span className="inline-flex" style={{ color: c.primary }}>{Icon.gift}</span>
              <p className="text-lg mt-2" style={{ fontFamily: font.title, color: c.primary }}>Kirim Kado{giftRecipient ? `: ${giftRecipient}` : ''}</p>
              <p className="text-sm whitespace-pre-line mt-1">{giftAddress}</p>
            </div>
          )}

          {accounts.length > 0 && <PButton s={s} onClick={() => setOpen((v) => !v)} icon={Icon.card}>{buttonText}</PButton>}

          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="space-y-3 pt-6">
                  {accounts.map((acc, i) => (
                    <div key={i} className="bg-white px-5 py-4 text-left" style={{ color: '#3F3A36', borderRadius: Math.min(preset.radius, 10) }}>
                      <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: c.primary }}>{acc.bankName}</p>
                      <p className="text-xl font-bold tabular-nums tracking-wide mt-1">{acc.accountNumber}</p>
                      <div className="flex items-center justify-between gap-3 mt-1">
                        <p className="text-sm">a.n. {acc.accountName}</p>
                        <CopyButton text={acc.accountNumber} bg={c.primary} fg={c.onPrimary} radius={preset.buttonRadius} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </FadeInView>
    </PSection>
  )
}
