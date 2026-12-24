'use client'
/**
 * Daftar tamu dengan tombol kirim. Sekali klik membuka WhatsApp/Facebook/Instagram dan menandai tamu sudah dikirim.
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Link2, MessageCircle, QrCode, Trash2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { GuestQr } from '@/presentation/components/GuestQr'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { facebookShareUrl, INSTAGRAM_DM_URL, whatsappSendUrl } from '@/lib/guest-message'
import type { GuestListItem } from '@/application/queries/guest.queries'
import { deleteGuestAction, markGuestSentAction } from './_actions/guest.actions'

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
    <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
  </svg>
)

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="size-4">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
)

/**
 * Menyalin saat itu juga, sebelum tab Facebook/Instagram terbuka. Clipboard API berjalan belakangan
 * dan ditolak browser bila halaman ini sudah kehilangan fokus, jadi hanya dipakai sebagai cadangan.
 */
async function copyText(text: string): Promise<void> {
  const active = document.activeElement as HTMLElement | null
  const area = document.createElement('textarea')
  area.value = text
  area.readOnly = true
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
  document.body.appendChild(area)
  area.select()
  area.setSelectionRange(0, text.length)
  const copied = document.execCommand('copy')
  area.remove()
  active?.focus({ preventScroll: true })
  if (!copied) await navigator.clipboard.writeText(text)
}

const shareClass = 'inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:flex-none'

function GuestRow({ guest, no, showSlug }: { guest: GuestListItem; no: number; showSlug: boolean }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [sent, setSent] = useState(Boolean(guest.sentAt))
  const [copied, setCopied] = useState<'link' | 'text' | null>(null)
  const [isPending, startTransition] = useTransition()

  const mark = (value: boolean) => {
    setSent(value)
    markGuestSentAction(guest.id, value).then((r) => { if (!r.success) setSent(!value) }, () => setSent(!value))
  }
  const copy = async (what: 'link' | 'text') => {
    try {
      await copyText(what === 'link' ? guest.invitationUrl : guest.message)
      setCopied(what)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      showAlert('Tidak bisa menyalin', 'Browser menolak akses salin. Coba lagi atau pakai browser lain.', 'error')
    }
  }
  const remove = () =>
    showAlert('Hapus tamu?', `"${guest.guestName}" dan jawaban RSVP-nya akan dihapus. Tautan yang sudah dikirim tetap membuka undangan.`, 'confirm', () =>
      startTransition(async () => {
        const res = await deleteGuestAction(guest.id)
        if (!res.success) showAlert('Gagal menghapus', res.error ?? 'Tamu gagal dihapus.', 'error')
        router.refresh()
      }))

  return (
    <li className={`flex flex-col gap-3 p-4 2xl:flex-row 2xl:items-center 2xl:justify-between ${sent ? 'bg-muted/40' : ''}`}>
      <div className="flex min-w-0 items-start gap-3">
        <span className="w-6 shrink-0 pt-0.5 text-right text-xs text-muted-foreground tabular-nums">{no}</span>
        <div className="min-w-0 space-y-1">
          <p className="break-words font-semibold text-foreground">{guest.guestName}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <StatusBadge status={guest.attendanceStatus} />
            {showSlug && <span className="font-mono">/{guest.weddingSlug}</span>}
            {sent && (
              <button type="button" onClick={() => mark(false)} title="Klik untuk membatalkan tanda" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                <Check className="size-3.5" /> Sudah dikirim
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-9 2xl:shrink-0 2xl:pl-0">
        {guest.canSend && (
          <>
            <a href={whatsappSendUrl(guest.message)} target="_blank" rel="noopener noreferrer" onClick={() => mark(true)} className={`${shareClass} bg-[#128C4A]`}>
              <MessageCircle className="size-4" /> WhatsApp
            </a>
            {/* Facebook & Instagram tidak menerima teks dari luar, jadi teksnya disalin untuk ditempel */}
            <a href={facebookShareUrl(guest.invitationUrl)} target="_blank" rel="noopener noreferrer" onClick={() => { void copy('text'); mark(true) }} className={`${shareClass} bg-[#1467D8]`}>
              <FacebookIcon /> Facebook
            </a>
            <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" onClick={() => { void copy('text'); mark(true) }} className={`${shareClass} bg-[#C13584]`}>
              <InstagramIcon /> DM Instagram
            </a>
          </>
        )}
        <Button variant="outline" size="sm" onClick={() => copy('link')}>
          {copied === 'link' ? <Check /> : <Link2 />} {copied === 'link' ? 'Tersalin' : 'Salin link'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => copy('text')}>
          {copied === 'text' ? <Check /> : <Copy />} {copied === 'text' ? 'Tersalin' : 'Salin teks'}
        </Button>
        <GuestQr name={guest.guestName} code={guest.guestCode} canDownload className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          <QrCode /> QR
        </GuestQr>
        <Button variant="ghost" size="sm" onClick={remove} disabled={isPending} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
          <Trash2 /> Hapus
        </Button>
      </div>
    </li>
  )
}

export function GuestList({ guests, startNo, showSlug }: { guests: GuestListItem[]; startNo: number; showSlug: boolean }) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {guests.map((g, i) => <GuestRow key={g.id} guest={g} no={startNo + i} showSlug={showSlug} />)}
    </ul>
  )
}
