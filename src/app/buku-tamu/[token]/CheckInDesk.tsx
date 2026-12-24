'use client'
/**
 * Meja resepsionis: scan QR tamu, atau cari namanya bila tamu tidak membawa QR.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Loader2, Minus, Plus, Search, TriangleAlert, Undo2, UserPlus, X } from 'lucide-react'
import { arrivalTime, codeFromQr, MAX_PEOPLE, type CheckInGuest, type CheckInTotals } from '@/lib/check-in'
import { addWalkInAction, checkInAction, searchCheckInAction, updateCheckInAction, type CheckInResult } from './_actions/check-in.actions'
import { QrScanner } from './QrScanner'

type Shown = CheckInResult | { status: 'offline' }

const PROBLEMS: Record<'unknown' | 'closed' | 'invalid' | 'offline', { title: string; body: string }> = {
  unknown: { title: 'QR tidak dikenal', body: 'QR ini bukan milik tamu acara ini. Cari nama tamunya di bawah.' },
  closed: { title: 'Tautan tidak berlaku lagi', body: 'Minta tautan terbaru kepada pemilik acara.' },
  invalid: { title: 'Data tidak lengkap', body: 'Isi nama tamu, maksimal 100 huruf.' },
  offline: { title: 'Belum tercatat', body: 'Koneksi internet bermasalah. Scan atau pilih tamu ini sekali lagi.' },
}

const RSVP_LABEL: Record<string, string> = {
  ATTENDING: 'RSVP: hadir',
  NOT_ATTENDING: 'RSVP: tidak hadir',
  MAYBE: 'RSVP: mungkin',
  UNKNOWN: 'Belum mengisi RSVP',
}

export function CheckInDesk({ token, title, timeZone, initialTotals }: {
  token: string
  title: string
  timeZone: string
  initialTotals: CheckInTotals
}) {
  const [totals, setTotals] = useState(initialTotals)
  const [result, setResult] = useState<Shown | null>(null)
  const [recent, setRecent] = useState<CheckInGuest[]>([])
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<{ query: string; items: CheckInGuest[] } | null>(null)
  const busyRef = useRef(false)
  const audioRef = useRef<AudioContext | null>(null)

  // Browser hanya mengizinkan suara yang disiapkan saat ada sentuhan
  const prepareSound = useCallback(() => {
    try {
      audioRef.current ??= new AudioContext()
      void audioRef.current.resume()
    } catch { /* tanpa suara pun scan tetap jalan */ }
  }, [])

  const signal = (ok: boolean) => {
    navigator.vibrate?.(ok ? 80 : [120, 80, 120])
    const audio = audioRef.current
    if (!audio) return
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.frequency.value = ok ? 880 : 220
    volume.gain.value = 0.15
    tone.connect(volume).connect(audio.destination)
    tone.start()
    tone.stop(audio.currentTime + (ok ? 0.12 : 0.35))
  }

  const run = async (action: () => Promise<CheckInResult>, quiet = false) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      const res = await action()
      setResult(res)
      if ('totals' in res) {
        setTotals(res.totals)
        const { guest } = res
        // Yang dicatat dari perangkat ini, terbaru di atas; perubahan jumlah tidak menggeser urutan
        setRecent((list) => {
          if (!guest.arrivedAt) return list.filter((g) => g.id !== guest.id)
          if (list.some((g) => g.id === guest.id)) return list.map((g) => (g.id === guest.id ? guest : g))
          return res.status === 'arrived' ? [guest, ...list].slice(0, 8) : list
        })
        setFound((f) => f && { ...f, items: f.items.map((g) => (g.id === guest.id ? guest : g)) })
      }
      if (!quiet) signal(res.status === 'arrived')
    } catch {
      setResult({ status: 'offline' })
      signal(false)
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const term = query.trim()
  useEffect(() => {
    if (term.length < 2) return
    let stale = false
    const timer = setTimeout(async () => {
      try {
        const items = await searchCheckInAction(token, term)
        if (stale) return
        if (items) setFound({ query: term, items })
        else setResult({ status: 'closed' })
      } catch {
        if (!stale) setResult({ status: 'offline' })
      }
    }, 300)
    return () => { stale = true; clearTimeout(timer) }
  }, [term, token])

  const scan = (text: string) => {
    if (busyRef.current) return false
    void run(() => checkInAction(token, { guestCode: codeFromQr(text) }))
    return true
  }
  const pick = (id: string) => { prepareSound(); void run(() => checkInAction(token, { id })) }
  const addWalkIn = () => {
    prepareSound()
    void run(async () => {
      const res = await addWalkInAction(token, term)
      if (res.status === 'arrived') setQuery('')
      return res
    })
  }
  const shown = term.length >= 2 && found?.query === term ? found.items : null

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#6B5A40]">Buku Tamu</p>
          <h1 className="break-words text-2xl font-extrabold tracking-tight text-[#3A2508] sm:text-3xl">{title}</h1>
        </div>
        <p className="text-sm text-[#5A4A33]">
          <strong className="text-2xl font-extrabold tabular-nums text-[#3A2508]">{totals.arrived}</strong> dari {totals.guests} tamu datang ({totals.people} orang)
        </p>
      </header>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:gap-8">
        <div>
          <QrScanner onStart={prepareSound} onScan={scan} />
          <p className="mt-3 text-center text-sm text-[#5A4A33]">Arahkan kamera ke QR tamu. Setelah tercatat, langsung lanjut ke tamu berikutnya.</p>
        </div>

        <div className="space-y-5">
          <div aria-live="assertive">
            <ResultCard
              result={result}
              busy={busy}
              timeZone={timeZone}
              onPeople={(id, count) => void run(() => updateCheckInAction(token, id, count), true)}
              onClose={() => setResult(null)}
            />
          </div>

          <section className="rounded-2xl border border-[#E8DCBD] bg-white p-4">
            <label htmlFor="cari-tamu" className="text-sm font-semibold text-[#3A2508]">Tamu tidak membawa QR? Cari namanya</label>
            <div className="relative mt-2">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[#6B5A40]" />
              <input
                id="cari-tamu"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={100}
                autoComplete="off"
                placeholder="Ketik minimal 2 huruf"
                className="h-12 w-full rounded-xl border border-[#D9CBA6] bg-white pl-11 pr-3 text-base outline-none placeholder:text-[#7A6A50] focus:border-[#B98A10] focus:ring-2 focus:ring-[#E2B21C]/40"
              />
            </div>
            {term.length >= 2 && !shown && <p className="mt-3 flex items-center gap-2 text-sm text-[#5A4A33]"><Loader2 className="size-4 animate-spin" /> Mencari…</p>}
            {shown && (
              <>
                {shown.length ? (
                  <ul className="mt-2 max-h-80 divide-y divide-[#EFE6CF] overflow-y-auto">
                    {shown.map((g) => (
                      <li key={g.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="break-words font-semibold">{g.name}</p>
                          <p className="text-xs text-[#5A4A33]">{RSVP_LABEL[g.attendance] ?? ''}</p>
                        </div>
                        {g.arrivedAt ? (
                          <span className="shrink-0 text-sm font-semibold text-[#0F6B3C]">Datang {arrivalTime(g.arrivedAt, timeZone)}</span>
                        ) : (
                          <button type="button" disabled={busy} onClick={() => pick(g.id)} className="h-10 shrink-0 rounded-full bg-[#0F7A45] px-4 text-sm font-semibold text-white disabled:opacity-60">Catat datang</button>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-[#5A4A33]">Tidak ada tamu bernama &quot;{term}&quot; di daftar.</p>
                )}
                <button type="button" disabled={busy} onClick={addWalkIn} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D9CBA6] px-4 py-2 text-left text-sm font-semibold text-[#3A2508] disabled:opacity-60">
                  <UserPlus className="size-4 shrink-0" /> <span className="break-all">Catat &quot;{term}&quot; sebagai tamu baru</span>
                </button>
              </>
            )}
          </section>

          {recent.length > 0 && (
            <section aria-labelledby="baru-datang" className="rounded-2xl border border-[#E8DCBD] bg-white p-4">
              <h2 id="baru-datang" className="text-sm font-semibold text-[#3A2508]">Baru datang</h2>
              <ul className="mt-1 divide-y divide-[#EFE6CF]">
                {recent.map((g) => (
                  <li key={g.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0 break-words font-semibold">{g.name}</span>
                    <span className="shrink-0 tabular-nums text-[#5A4A33]">{g.people} orang, {g.arrivedAt && arrivalTime(g.arrivedAt, timeZone)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function ResultCard({ result, busy, timeZone, onPeople, onClose }: {
  result: Shown | null
  busy: boolean
  timeZone: string
  onPeople: (id: string, count: number | null) => void
  onClose: () => void
}) {
  if (!result) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D9CBA6] p-6 text-center text-sm text-[#5A4A33]">
        {busy ? 'Memeriksa…' : 'Nama tamu muncul di sini setelah QR-nya terbaca.'}
      </div>
    )
  }

  if (!('guest' in result)) {
    const { title, body } = PROBLEMS[result.status]
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-[#A61B1B] p-5 text-white">
        <TriangleAlert className="mt-0.5 size-6 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-xl font-extrabold">{title}</p>
          <p className="mt-1 text-sm">{body}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup pesan" className="-m-2 p-2"><X className="size-5" /></button>
      </div>
    )
  }

  const { guest, status } = result
  if (status === 'cancelled') {
    return <div className="rounded-2xl border border-[#D9CBA6] bg-white p-5 text-sm">Kedatangan <strong>{guest.name}</strong> dibatalkan.</div>
  }
  const already = status === 'already'
  const step = 'flex size-11 items-center justify-center rounded-full bg-black/20 disabled:opacity-40'
  return (
    <div className={`rounded-2xl p-5 ${already ? 'bg-[#F2C230] text-[#24170A]' : 'bg-[#0F6B3C] text-white'}`}>
      <p className="flex items-center gap-2 text-sm font-semibold">
        {already ? <TriangleAlert className="size-5" /> : <Check className="size-5" />}
        {already ? 'QR ini sudah pernah dicatat' : 'Tercatat datang'}{guest.arrivedAt && `, pukul ${arrivalTime(guest.arrivedAt, timeZone)}`}
      </p>
      <p className="mt-2 break-words text-3xl font-extrabold leading-tight">{guest.name}</p>
      <p className="mt-1 text-sm">{RSVP_LABEL[guest.attendance] ?? ''}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Kurangi jumlah orang" disabled={busy || guest.people <= 1} onClick={() => onPeople(guest.id, guest.people - 1)} className={step}><Minus className="size-5" /></button>
          <span className="min-w-16 text-center text-lg font-bold tabular-nums">{guest.people} orang</span>
          <button type="button" aria-label="Tambah jumlah orang" disabled={busy || guest.people >= MAX_PEOPLE} onClick={() => onPeople(guest.id, guest.people + 1)} className={step}><Plus className="size-5" /></button>
        </div>
        <button type="button" disabled={busy} onClick={() => onPeople(guest.id, null)} className="inline-flex h-11 items-center gap-1.5 px-2 text-sm font-semibold underline underline-offset-4 disabled:opacity-50">
          <Undo2 className="size-4" /> Batalkan
        </button>
      </div>
    </div>
  )
}
