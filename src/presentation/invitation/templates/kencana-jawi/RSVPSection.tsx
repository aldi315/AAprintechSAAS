'use client'
/**
 * Kencana Jawi RSVPSection — konfirmasi kehadiran + doa & ucapan (Server Action).
 * Setelah terkirim, ucapan tamu ditampilkan sebagai kartu terima kasih.
 */
import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { WishesList } from '@/presentation/invitation/components/WishesList'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, KencanaSection, SectionHeading, Gunungan, KJ_SURFACE, KJ_MUTED, KJ_SCRIPT } from './shared'

type AttendanceStatus = 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE'

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'NOT_ATTENDING', label: 'Berhalangan' },
  { value: 'MAYBE', label: 'Masih Ragu' },
]

export function RSVPSection({ data, props, guestName: initialGuestName, guestCode }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Doa & Ucapan'
  const description = (props.description as string) || ''
  const showGuestCount = (props.showGuestCount as boolean) ?? true
  const showMessage = (props.showMessage as boolean) ?? true

  const [attendance, setAttendance] = useState<AttendanceStatus | ''>('')
  const [guestName, setGuestName] = useState(initialGuestName ?? '')
  const [guestCount, setGuestCount] = useState(1)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const [wishes, setWishes] = useState(data.wishes ?? [])
  // Ucapan yang baru dikirim langsung muncul paling atas (tanpa muat ulang)
  const addOwnWish = () => {
    const text = message.trim()
    if (!text) return
    setWishes((prev) => [
      { id: `baru-${Date.now()}`, name: guestName.trim(), message: text, attendance: attendance || 'UNKNOWN', createdAt: new Date().toISOString() },
      ...prev.filter((w) => w.name !== guestName.trim()),
    ])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!attendance || !guestName.trim()) {
      setError('Nama dan konfirmasi kehadiran wajib diisi.')
      return
    }
    setError('')

    startTransition(async () => {
      const result = await submitRsvpAction({
        weddingId: data.id,
        guestName: guestName.trim(),
        guestCode: guestCode ?? '',
        attendance,
        totalGuest: attendance === 'ATTENDING' ? guestCount : 1,
        message: showMessage ? message : '',
      })
      if (result.success) { setSubmitted(true); addOwnWish() }
      else setError(result.error ?? 'Terjadi kesalahan. Silakan coba lagi.')
    })
  }

  const fieldStyle = { backgroundColor: 'rgba(0,0,0,0.25)', color: textColor, borderColor: `${themeColor}40` }
  const fieldClass = 'w-full px-4 py-3 rounded-xl text-base outline-none border transition-colors focus:border-[var(--kj-gold)] placeholder:opacity-50'

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-lg mx-auto">
        <SectionHeading eyebrow="RSVP" title={title} color={themeColor} />
        {description && (
          <motion.p variants={fadeUp} className="text-center leading-relaxed mb-8" style={{ color: KJ_MUTED }}>{description}</motion.p>
        )}

        {submitted ? (
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="rounded-2xl border p-8 text-center" style={{ backgroundColor: KJ_SURFACE, borderColor: `${themeColor}66` }}>
            <Gunungan color={themeColor} className="w-10 h-14 mx-auto mb-4" />
            <p className="text-4xl mb-2" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>Matur Nuwun</p>
            <p className="text-sm mb-5" style={{ color: KJ_MUTED }}>Konfirmasi & doa Anda telah kami terima.</p>
            {message.trim() && (
              <blockquote className="text-left rounded-xl p-4 border-l-2" style={{ borderColor: themeColor, backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <p className="font-semibold">{guestName}</p>
                <p className="text-sm italic mt-1" style={{ color: KJ_MUTED }}>&ldquo;{message.trim()}&rdquo;</p>
              </blockquote>
            )}
          </motion.div>
        ) : (
          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border p-6"
            style={{ backgroundColor: KJ_SURFACE, borderColor: `${themeColor}40`, ['--kj-gold' as string]: themeColor }}
          >
            <label className="block">
              <span className="block text-[11px] uppercase tracking-[0.25em] mb-2" style={{ color: themeColor }}>Nama</span>
              <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Nama Anda" maxLength={100} className={fieldClass} style={fieldStyle} />
            </label>

            <div>
              <span className="block text-[11px] uppercase tracking-[0.25em] mb-2" style={{ color: themeColor }}>Kehadiran</span>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Konfirmasi kehadiran">
                {ATTENDANCE_OPTIONS.map((opt) => {
                  const selected = attendance === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setAttendance(opt.value)}
                      className="py-2.5 rounded-xl text-sm font-semibold border transition-colors"
                      style={{
                        backgroundColor: selected ? themeColor : 'transparent',
                        borderColor: selected ? themeColor : `${themeColor}40`,
                        color: selected ? bgColor : textColor,
                      }}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {showGuestCount && attendance === 'ATTENDING' && (
              <div className="flex items-center justify-between">
                <span className="text-sm" style={{ color: KJ_MUTED }}>Jumlah tamu</span>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Kurangi tamu" onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="w-9 h-9 rounded-full border text-lg" style={{ borderColor: `${themeColor}66` }}>−</button>
                  <span className="w-6 text-center font-semibold tabular-nums">{guestCount}</span>
                  <button type="button" aria-label="Tambah tamu" onClick={() => setGuestCount(Math.min(10, guestCount + 1))} className="w-9 h-9 rounded-full border text-lg" style={{ borderColor: `${themeColor}66` }}>+</button>
                </div>
              </div>
            )}

            {showMessage && (
              <label className="block">
                <span className="block text-[11px] uppercase tracking-[0.25em] mb-2" style={{ color: themeColor }}>Doa & Ucapan</span>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tuliskan doa restu untuk kedua mempelai..." rows={4} maxLength={500} className={`${fieldClass} resize-none`} style={fieldStyle} />
              </label>
            )}

            {error && <p className="text-sm text-center" style={{ color: '#E8A39A' }}>{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.25em] disabled:opacity-50"
              style={{ backgroundColor: themeColor, color: bgColor }}
            >
              {isPending ? 'Mengirim...' : 'Kirim Ucapan'}
            </button>
          </motion.form>
        )}
        <WishesList wishes={wishes} accent={themeColor} textColor={textColor} surface="rgba(0,0,0,0.25)" radius={14} />
      </FadeInView>
    </KencanaSection>
  )
}
