'use client'
/**
 * Spotiviw GiftSection — "Digital Gift": kartu rekening bergaya kartu playlist
 * (salin nomor sekali ketuk), alamat kirim kado, dan tombol konfirmasi WhatsApp.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, Icon, SpotiviwSection, SectionTitle, SV_GRADIENTS, SV_MUTED, SV_SURFACE } from './shared'

interface GiftAccount {
  bankName: string
  accountNumber: string
  accountName: string
}

function CopyButton({ text, themeColor }: { text: string; themeColor: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {})
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold"
      style={{ backgroundColor: copied ? themeColor : 'rgba(255,255,255,0.15)', color: copied ? '#0E0E0E' : '#FFFFFF' }}
    >
      <Icon.copy className="size-3.5" />
      {copied ? 'Tersalin' : 'Salin'}
    </button>
  )
}

/** Nomor WA → format internasional untuk tautan wa.me */
function waLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, '').replace(/^0/, '62')
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : ''
}

export function GiftSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Digital Gift'
  const description = (props.description as string) || ''
  const accounts = ((props.accounts as GiftAccount[]) || []).filter((a) => a?.accountNumber)
  const giftRecipient = (props.giftRecipient as string) || ''
  const giftAddress = (props.giftAddress as string) || ''
  const wa = waLink((props.whatsappNumber as string) || '', `Halo, saya ingin konfirmasi hadiah untuk pernikahan ${data.groomName} & ${data.brideName}.`)
  const [showAccounts, setShowAccounts] = useState(false)

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="gift">
      <FadeInView variants={staggerContainer}>
        <SectionTitle>{title}</SectionTitle>
        {description && <motion.p variants={fadeUp} className="-mt-2 mb-5 text-sm leading-relaxed" style={{ color: SV_MUTED }}>{description}</motion.p>}

        {accounts.length > 0 && (
          <motion.div variants={fadeUp}>
            <button
              type="button"
              onClick={() => setShowAccounts((v) => !v)}
              aria-expanded={showAccounts}
              className="h-12 w-full rounded-full text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ backgroundColor: themeColor, color: '#0E0E0E' }}
            >
              {showAccounts ? 'Tutup rekening' : 'Lihat rekening'}
            </button>
            <AnimatePresence initial={false}>
              {showAccounts && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pt-4">
                    {accounts.map((a, i) => (
                      <div key={i} className="relative overflow-hidden rounded-2xl p-5 text-white" style={{ background: SV_GRADIENTS[(i + 2) % SV_GRADIENTS.length] }}>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">{a.bankName}</p>
                        <p className="mt-3 font-mono text-2xl font-bold tracking-wider">{a.accountNumber}</p>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <p className="truncate text-sm text-white/80">a.n. {a.accountName}</p>
                          <CopyButton text={a.accountNumber} themeColor={themeColor} />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {giftAddress && (
          <motion.div variants={fadeUp} className="mt-4 rounded-2xl p-5" style={{ backgroundColor: SV_SURFACE }}>
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <span style={{ color: themeColor }}><Icon.gift className="size-4" /></span>
              Kirim kado
            </p>
            {giftRecipient && <p className="mt-2 text-sm font-semibold">Penerima: {giftRecipient}</p>}
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed" style={{ color: SV_MUTED }}>{giftAddress}</p>
            <div className="mt-3">
              <CopyButton text={giftAddress} themeColor={themeColor} />
            </div>
          </motion.div>
        )}

        {wa && (
          <motion.a
            variants={fadeUp}
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-12 w-full items-center justify-center rounded-full border text-xs font-extrabold uppercase tracking-[0.16em]"
            style={{ borderColor: `${textColor}55` }}
          >
            Konfirmasi via WhatsApp
          </motion.a>
        )}
      </FadeInView>
    </SpotiviwSection>
  )
}
