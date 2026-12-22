'use client'
/**
 * Nikahflix RSVPSection — form konfirmasi kehadiran (tema gelap) dengan Server Action.
 */
import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { WishesList } from '@/presentation/invitation/components/WishesList'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, NF_MUTED, NF_SURFACE } from './shared'

type AttendanceStatus = 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE'

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'NOT_ATTENDING', label: 'Tidak Hadir' },
  { value: 'MAYBE', label: 'Mungkin' },
]

export function RSVPSection({ data, props, guestName: initialGuestName, guestCode }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Kirim Ucapan & RSVP'
  const description = (props.description as string) || 'Mohon konfirmasi kehadiran Anda serta kirimkan doa & ucapan untuk kedua mempelai.'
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
        totalGuest: guestCount,
        message: showMessage ? message : '',
      })

      if (result.success) {
        setSubmitted(true)
        addOwnWish()
      } else {
        setError(result.error ?? 'Terjadi kesalahan. Silakan coba lagi.')
      }
    })
  }

  const inputClass = 'w-full px-4 py-3 rounded text-sm outline-none border border-white/10 focus:border-white/40 transition-colors placeholder:text-white/30'

  return (
    <div className="w-full py-12 px-6" style={{ backgroundColor: bgColor, color: textColor }}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        <motion.h2 variants={fadeUp} className="text-3xl font-bold uppercase mb-2">{title}</motion.h2>
        <motion.p variants={fadeUp} className="text-sm mb-6" style={{ color: NF_MUTED }}>{description}</motion.p>

        {submitted ? (
          <motion.div variants={fadeUp} className="rounded-lg p-8 text-center" style={{ backgroundColor: NF_SURFACE }}>
            <p className="text-2xl font-bold mb-2" style={{ color: themeColor }}>Terima Kasih!</p>
            <p className="text-sm" style={{ color: '#D2D2D2' }}>Konfirmasi & ucapan Anda telah kami terima.</p>
          </motion.div>
        ) : (
          <motion.form variants={fadeUp} onSubmit={handleSubmit} className="space-y-4 rounded-lg p-5" style={{ backgroundColor: NF_SURFACE }}>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Nama Anda"
              className={inputClass}
              style={{ backgroundColor: '#222', color: textColor }}
            />

            <div className="grid grid-cols-3 gap-2">
              {ATTENDANCE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAttendance(opt.value)}
                  className="py-2.5 rounded text-xs font-semibold transition-colors border"
                  style={{
                    backgroundColor: attendance === opt.value ? themeColor : '#222',
                    borderColor: attendance === opt.value ? themeColor : 'rgba(255,255,255,0.1)',
                    color: '#fff',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {showGuestCount && attendance === 'ATTENDING' && (
              <div className="flex items-center justify-between">
                <span className="text-sm" style={{ color: NF_MUTED }}>Jumlah tamu</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="w-9 h-9 rounded bg-[#333] text-lg">−</button>
                  <span className="w-6 text-center font-semibold">{guestCount}</span>
                  <button type="button" onClick={() => setGuestCount(Math.min(10, guestCount + 1))} className="w-9 h-9 rounded bg-[#333] text-lg">+</button>
                </div>
              </div>
            )}

            {showMessage && (
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis ucapan & doa..."
                rows={3}
                className={`${inputClass} resize-none`}
                style={{ backgroundColor: '#222', color: textColor }}
              />
            )}

            {error && <p className="text-xs text-center" style={{ color: themeColor }}>{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 rounded text-xs font-bold uppercase tracking-[0.2em] text-white disabled:opacity-50"
              style={{ backgroundColor: themeColor }}
            >
              {isPending ? 'Mengirim...' : 'Kirim'}
            </button>
          </motion.form>
        )}
        <WishesList wishes={wishes} accent={themeColor} textColor={textColor} surface="#1f1f1f" radius={6} />
      </FadeInView>
    </div>
  )
}
