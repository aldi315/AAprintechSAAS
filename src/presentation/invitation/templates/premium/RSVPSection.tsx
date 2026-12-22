'use client'
/**
 * Premium RSVPSection — section gelap "Beri Doa & Ucapan": formulir konfirmasi
 * kehadiran + ucapan (Server Action) di atas kartu terang.
 */
import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { WishesList } from '@/presentation/invitation/components/WishesList'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, PSection } from './shared'

type AttendanceStatus = 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE'

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'NOT_ATTENDING', label: 'Tidak Hadir' },
  { value: 'MAYBE', label: 'Ragu' },
]

const INK = '#3F3A36'

export function RSVPSection({ data, props, guestName: initialGuestName, guestCode }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const titleTop = (props.titleTop as string) ?? 'Beri Doa & Ucapan Terbaikmu'
  const title = (props.title as string) || 'Untuk Kedua Mempelai'
  const description = (props.description as string) || ''
  const footer = (props.footer as string) || ''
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

  const r = Math.min(preset.radius, 10)
  const fieldClass = 'w-full px-4 py-3 text-sm outline-none border border-[#E2DDD6] bg-white focus:border-[var(--pm-accent)] placeholder:text-[#A9A29A]'

  return (
    <PSection s={s} tone="dark" dataPm="wishes">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        <motion.div variants={fadeUp} className="text-center mb-6">
          {titleTop && <p className="text-[24px] leading-tight" style={{ fontFamily: font.eyebrow, color: c.primary }}>{titleTop}</p>}
          <h2 className="text-[28px] leading-tight" style={{ fontFamily: font.title, fontWeight: preset.titleWeight }}>{title}</h2>
          {description && <p className="text-sm mt-4 leading-relaxed opacity-90">{description}</p>}
        </motion.div>

        {submitted ? (
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="p-6 text-center bg-white" style={{ color: INK, borderRadius: r }}>
            <p className="text-2xl mb-1" style={{ fontFamily: font.eyebrow, color: c.primary }}>Terima Kasih</p>
            <p className="text-sm mb-4">Konfirmasi &amp; doa Anda telah kami terima.</p>
            {message.trim() && (
              <blockquote className="text-left p-4 border-l-[3px]" style={{ borderColor: c.primary, backgroundColor: `${c.primary}12` }}>
                <p className="font-bold text-sm">{guestName}</p>
                <p className="text-sm italic mt-1">&ldquo;{message.trim()}&rdquo;</p>
              </blockquote>
            )}
          </motion.div>
        ) : (
          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            className="space-y-3 p-5"
            style={{ backgroundColor: '#FAF8F5', color: INK, borderRadius: r, ['--pm-accent' as string]: c.primary }}
          >
            <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Nama" maxLength={100} className={fieldClass} style={{ borderRadius: r }} aria-label="Nama" />
            {showMessage && (
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ucapan & doa" rows={4} maxLength={500} className={`${fieldClass} resize-none`} style={{ borderRadius: r }} aria-label="Ucapan" />
            )}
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
                    className="py-2.5 text-xs font-bold border transition-colors"
                    style={{ backgroundColor: selected ? c.primary : '#FFFFFF', borderColor: selected ? c.primary : '#E2DDD6', color: selected ? c.onPrimary : INK, borderRadius: r }}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
            {showGuestCount && attendance === 'ATTENDING' && (
              <div className="flex items-center justify-between px-1">
                <span className="text-sm">Jumlah tamu</span>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Kurangi tamu" onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="w-8 h-8 border border-[#E2DDD6] bg-white" style={{ borderRadius: r }}>−</button>
                  <span className="w-5 text-center font-bold tabular-nums">{guestCount}</span>
                  <button type="button" aria-label="Tambah tamu" onClick={() => setGuestCount(Math.min(10, guestCount + 1))} className="w-8 h-8 border border-[#E2DDD6] bg-white" style={{ borderRadius: r }}>+</button>
                </div>
              </div>
            )}
            {error && <p className="text-sm text-center text-red-700">{error}</p>}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 text-[11px] font-bold uppercase tracking-[0.2em] disabled:opacity-50"
              style={{ backgroundColor: c.primary, color: c.onPrimary, borderRadius: preset.buttonRadius }}
            >
              {isPending ? 'Mengirim...' : 'Kirim Ucapan'}
            </button>
          </motion.form>
        )}

        <WishesList wishes={wishes} accent={c.primary} textColor={INK} surface="#FFFFFF" radius={r} />
        {footer && <motion.p variants={fadeUp} className="text-center text-sm mt-10" style={{ fontFamily: font.eyebrow }}>{footer}</motion.p>}
      </FadeInView>
    </PSection>
  )
}
