'use client'
/**
 * Spotiviw RSVPSection — "Beri Doa & Ucapan": konfirmasi kehadiran + ucapan (Server Action).
 * Setelah terkirim, ucapan tamu tampil sebagai kartu "komentar" bergaya aplikasi musik.
 */
import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { WishesList } from '@/presentation/invitation/components/WishesList'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, Icon, SpotiviwSection, SectionTitle, SV_MUTED, SV_SURFACE, SV_SURFACE_2 } from './shared'

// Hanya dua pilihan: enum AttendanceStatus di database tidak punya status "ragu"
type Attendance = 'ATTENDING' | 'NOT_ATTENDING'
const OPTIONS: { value: Attendance; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'NOT_ATTENDING', label: 'Tidak hadir' },
]

export function RSVPSection({ data, props, guestName: initialGuestName, guestCode }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Beri Doa & Ucapan Terbaikmu'
  const description = (props.description as string) || ''
  const showGuestCount = (props.showGuestCount as boolean) ?? true
  const showMessage = (props.showMessage as boolean) ?? true

  const [attendance, setAttendance] = useState<Attendance | ''>('')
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

  const field = 'w-full rounded-lg border border-transparent px-4 py-3 text-base outline-none transition-colors placeholder:text-white/35 focus:border-[var(--sv-accent)]'
  const fieldStyle = { backgroundColor: SV_SURFACE_2, color: textColor }

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="wish">
      <FadeInView variants={staggerContainer}>
        <SectionTitle>{title}</SectionTitle>
        {description && <motion.p variants={fadeUp} className="-mt-2 mb-5 text-sm leading-relaxed" style={{ color: SV_MUTED }}>{description}</motion.p>}

        {submitted ? (
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="rounded-2xl p-6" style={{ backgroundColor: SV_SURFACE }}>
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full" style={{ backgroundColor: themeColor, color: '#0E0E0E' }}>
                <Icon.heart className="size-5" filled />
              </span>
              <div>
                <p className="font-extrabold">Terima kasih!</p>
                <p className="text-sm" style={{ color: SV_MUTED }}>Ucapanmu sudah masuk ke playlist kami.</p>
              </div>
            </div>
            {message.trim() && (
              <div className="mt-5 rounded-xl p-4" style={{ backgroundColor: SV_SURFACE_2 }}>
                <p className="text-sm font-bold">{guestName}</p>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: SV_MUTED }}>{message.trim()}</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl p-5"
            style={{ backgroundColor: SV_SURFACE, ['--sv-accent' as string]: themeColor }}
          >
            <label className="block">
              <span className="mb-2 block text-xs font-bold" style={{ color: SV_MUTED }}>Nama</span>
              <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Nama kamu" maxLength={100} className={field} style={fieldStyle} />
            </label>

            <div>
              <span className="mb-2 block text-xs font-bold" style={{ color: SV_MUTED }}>Kehadiran</span>
              <div className="flex gap-2" role="radiogroup" aria-label="Konfirmasi kehadiran">
                {OPTIONS.map((o) => {
                  const on = attendance === o.value
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setAttendance(o.value)}
                      className="h-9 rounded-full px-4 text-sm font-bold transition-colors"
                      style={{ backgroundColor: on ? themeColor : SV_SURFACE_2, color: on ? '#0E0E0E' : textColor }}
                    >
                      {o.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {showGuestCount && attendance === 'ATTENDING' && (
              <div className="flex items-center justify-between">
                <span className="text-sm" style={{ color: SV_MUTED }}>Jumlah tamu</span>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Kurangi tamu" onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="size-9 rounded-full text-lg font-bold" style={{ backgroundColor: SV_SURFACE_2 }}>−</button>
                  <span className="w-6 text-center font-bold tabular-nums">{guestCount}</span>
                  <button type="button" aria-label="Tambah tamu" onClick={() => setGuestCount(Math.min(10, guestCount + 1))} className="size-9 rounded-full text-lg font-bold" style={{ backgroundColor: SV_SURFACE_2 }}>+</button>
                </div>
              </div>
            )}

            {showMessage && (
              <label className="block">
                <span className="mb-2 block text-xs font-bold" style={{ color: SV_MUTED }}>Ucapan & doa</span>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tulis ucapan terbaikmu..." rows={4} maxLength={500} className={`${field} resize-none`} style={fieldStyle} />
              </label>
            )}

            {error && <p className="text-center text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="h-12 w-full rounded-full text-xs font-extrabold uppercase tracking-[0.16em] transition-transform active:scale-[0.98] disabled:opacity-50"
              style={{ backgroundColor: themeColor, color: '#0E0E0E' }}
            >
              {isPending ? 'Mengirim...' : 'Kirim Ucapan'}
            </button>
          </motion.form>
        )}
        <WishesList wishes={wishes} accent={themeColor} textColor={textColor} surface={SV_SURFACE_2} radius={12} />
      </FadeInView>
    </SpotiviwSection>
  )
}
