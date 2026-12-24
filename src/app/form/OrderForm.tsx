'use client'
import { useId, useState, useTransition } from 'react'
import Link from 'next/link'
import { CheckCircle2, ImageOff, Loader2, Send } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { TemplatePicker, type TemplateOption } from '@/app/dashboard/weddings/new/TemplatePicker'
import { EVENT_KINDS, eventKindOf, type EventKind } from '@/lib/event-kinds'
import { TIMEZONES } from '@/lib/event-time'
import type { WhatsappContact } from '@/lib/contacts.shared'
import { formatWhatsapp, waLink } from '@/lib/phone'
import { OrderSchema, orderSections, orderText, orderTitle, type OrderInput } from '@/lib/order-form'
import { readableOn } from '@/app/[store]/layouts/shared'
import { submitOrderAction } from './_actions/order.actions'

const box = 'w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#22180A] placeholder:text-[#9A8A6E] outline-none focus:border-[#3A2508] focus:ring-2 focus:ring-[#3A2508]/15'
const goldButton = 'inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-7 py-3.5 font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] transition hover:brightness-105 disabled:opacity-60'
const storeButton = 'inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold transition hover:brightness-95'
const plainButton = 'inline-flex items-center justify-center rounded-full border border-[#3A2508]/25 px-5 py-2.5 text-sm font-semibold text-[#3A2508] transition hover:bg-[#3A2508]/5'
const price = (n: number | null) => n === null ? '' : (n > 0 ? `Rp ${n.toLocaleString('id-ID')}` : 'Gratis')

/** Nama acara bawaan sesuai jenis; tetap bisa diubah pemesan */
const eventNames = (kind: EventKind): [string, string] =>
  kind === 'wedding' ? ['Akad Nikah', 'Resepsi'] : [kind === 'acara' ? 'Acara' : EVENT_KINDS[kind].label, 'Acara kedua']

type FieldError = { field: string; message: string } | null

function Field({ name, label, error, multiline, hint, required, className = '', ...rest }: {
  name: string
  label: string
  error: FieldError
  multiline?: boolean
  hint?: string
  required?: boolean
  className?: string
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'placeholder' | 'defaultValue' | 'maxLength' | 'inputMode' | 'autoComplete' | 'min'>) {
  const id = useId()
  const wrong = error?.field === name ? error.message : ''
  const shared = {
    id, name, required,
    'aria-invalid': Boolean(wrong) || undefined,
    'aria-describedby': wrong || hint ? `${id}-info` : undefined,
    className: `${box} ${wrong ? 'border-red-500' : 'border-[#3A2508]/20'}`,
  }
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#3A2508]">
        {label} {!required && <span className="font-normal text-[#7A6847]">(boleh kosong)</span>}
      </label>
      {multiline
        ? <textarea {...shared} rows={3} placeholder={rest.placeholder} maxLength={rest.maxLength} />
        : <input {...shared} {...rest} />}
      {(wrong || hint) && <p id={`${id}-info`} className={`mt-1.5 text-xs ${wrong ? 'font-medium text-red-700' : 'text-[#6B5A40]'}`}>{wrong || hint}</p>}
    </div>
  )
}

function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#3A2508]/10 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold tracking-tight text-[#3A2508]">{title}</h2>
      {note && <p className="mt-1 text-sm text-[#6B5A40]">{note}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

export function OrderForm({ templates, initialTemplateId, contacts, store }: {
  templates: TemplateOption[]
  initialTemplateId: string
  contacts: WhatsappContact[]
  /** Form milik toko reseller: isian disimpan untuk reseller itu, dan dikirim juga lewat WhatsApp ke contacts[0] */
  store?: { slug: string; color: string }
}) {
  const initial = templates.find((t) => t.id === initialTemplateId)
  const [templateId, setTemplateId] = useState(initial?.id ?? '')
  const [kindKey, setKindKey] = useState<EventKind>(initial ? eventKindOf(initial.name).key : 'wedding')
  const [picking, setPicking] = useState(false)
  const [two, setTwo] = useState(kindKey === 'wedding')
  const [error, setError] = useState<FieldError>(null)
  const [sent, setSent] = useState<string | null>(null)
  const [waUrl, setWaUrl] = useState('')
  /** false = hanya sampai lewat WhatsApp, karena gagal disimpan */
  const [stored, setStored] = useState(true)
  const [isPending, startTransition] = useTransition()

  const kind = EVENT_KINDS[kindKey]
  const selected = templates.find((t) => t.id === templateId)
  const kindTemplates = templates.filter((t) => eventKindOf(t.name).key === kindKey)
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'))

  const pickKind = (key: EventKind) => {
    setKindKey(key)
    setTwo(key === 'wedding')
    if (selected && eventKindOf(selected.name).key !== key) setTemplateId('')
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const get = (name: string) => String(fd.get(name) ?? '')
    const group = <K extends string>(prefix: string, keys: readonly K[]) =>
      Object.fromEntries(keys.map((k) => [k, get(`${prefix}.${k}`)])) as Record<K, string>
    const input: OrderInput = {
      customerName: get('customerName'),
      whatsapp: get('whatsapp'),
      kind: kindKey,
      templateId,
      people: (kind.single ? [0] : [0, 1]).map((i) => group(`people.${i}`, ['fullName', 'nickname', 'parents', 'instagram'])),
      timezone: get('timezone'),
      events: (two ? [0, 1] : [0]).map((i) => group(`events.${i}`, ['name', 'date', 'startTime', 'endTime', 'location', 'mapsUrl'])),
      accounts: [0, 1].map((i) => group(`accounts.${i}`, ['bankName', 'accountNumber', 'accountName'])),
      giftAddress: get('giftAddress'),
      giftRecipient: get('giftRecipient'),
      giftWhatsapp: get('giftWhatsapp'),
      note: get('note'),
    }
    const showError = (field: string, message: string) => {
      setError({ field, message })
      const wrong = field ? form.elements.namedItem(field) : null
      if (wrong instanceof HTMLElement) wrong.focus()
    }
    setError(null)
    if (store) {
      const parsed = OrderSchema.safeParse(input)
      if (!parsed.success) return showError(parsed.error.issues[0].path.join('.'), parsed.error.issues[0].message)
      const text = `Halo ${contacts[0].name}, saya ingin memesan undangan digital.\n\n${orderText(orderSections(parsed.data, selected?.name ?? 'Belum dipilih'))}`
      const url = `${waLink(contacts[0].number)}?text=${encodeURIComponent(text)}`
      // Harus langsung di dalam klik, supaya tidak dianggap pop-up dan diblokir browser
      window.open(url, '_blank', 'noopener')
      setWaUrl(url)
      startTransition(async () => {
        const saved = await submitOrderAction(input, get('website'), store.slug).catch(() => null)
        setStored(Boolean(saved?.success))
        setSent(orderTitle(parsed.data))
        window.scrollTo({ top: 0 })
      })
      return
    }
    startTransition(async () => {
      let result
      try {
        result = await submitOrderAction(input, get('website'))
      } catch {
        result = { success: false, error: 'Koneksi terputus. Isian Anda masih ada, coba kirim lagi.' }
      }
      if (result.success) {
        setSent(('title' in result && result.title) || 'undangan Anda')
        window.scrollTo({ top: 0 })
        return
      }
      showError(('field' in result && result.field) || '', result.error ?? 'Pesanan belum terkirim.')
    })
  }

  if (sent !== null && store) {
    return (
      <div role="status" className="mt-8 rounded-2xl border border-[#3A2508]/10 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#3A2508]">{stored ? 'Pesanan terkirim' : 'Satu langkah lagi: tekan kirim di WhatsApp'}</h2>
        <p className="mt-2 max-w-[60ch] leading-relaxed text-[#5A4A33]">
          {stored
            ? `Data ${sent} sudah diterima ${contacts[0].name}. Tekan kirim juga di WhatsApp supaya cepat ditanggapi, lalu kirim foto untuk undangan di obrolan yang sama.`
            : `Data ${sent} sudah tertulis di pesan untuk ${contacts[0].name}. Pesanan baru sampai setelah Anda menekan kirim. Setelah itu, kirim juga foto untuk undangan di obrolan yang sama.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F7A45] px-6 py-3 font-semibold text-white transition hover:bg-[#0B6638]">
            <Send className="size-4" /> Buka WhatsApp
          </a>
          <Link href={`/${store.slug}`} className={plainButton}>Kembali ke katalog</Link>
        </div>
      </div>
    )
  }

  if (sent !== null) {
    const text = encodeURIComponent(`Halo Admin AA Printech, saya sudah mengisi form pemesanan untuk ${sent}. Saya kirim fotonya di sini.`)
    return (
      <div role="status" className="mt-8 rounded-2xl border border-[#3A2508]/10 bg-white p-6 sm:p-8">
        <CheckCircle2 className="size-10 text-[#0F7A45]" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#3A2508]">Pesanan terkirim</h2>
        <p className="mt-2 max-w-[60ch] leading-relaxed text-[#5A4A33]">
          Data {sent} sudah kami terima. Admin akan menghubungi Anda lewat WhatsApp.
          {contacts.length > 0 && ' Supaya lebih cepat, kirim foto untuk undangan lewat WhatsApp sekarang.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {contacts.map((c) => (
            <a key={c.number} href={`${waLink(c.number)}?text=${text}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-full bg-[#0F7A45] px-6 py-3 font-semibold text-white transition hover:bg-[#0B6638]">
              Kirim foto ke {c.name}
            </a>
          ))}
          <Link href="/" className={plainButton}>Kembali ke beranda</Link>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-[#3A2508]/10 bg-white p-5 sm:p-6">
          <h2 id="jenis-acara" className="text-lg font-bold tracking-tight text-[#3A2508]">Jenis acara</h2>
          <div role="group" aria-labelledby="jenis-acara" className="mt-4 flex flex-wrap gap-2">
            {Object.values(EVENT_KINDS).map((k) => (
              <button key={k.key} type="button" aria-pressed={k.key === kindKey} onClick={() => pickKind(k.key)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${k.key === kindKey ? 'border-[#3A2508] bg-[#3A2508] text-white' : 'border-[#3A2508]/20 text-[#4A3A22] hover:border-[#3A2508]/50'}`}>
                {k.label}
              </button>
            ))}
          </div>
        </section>

        <Block title="Data pemesan">
          <Field name="customerName" label="Nama pemesan" required maxLength={80} autoComplete="name" error={error} />
          <Field name="whatsapp" label="Nomor WhatsApp" required type="tel" inputMode="tel" autoComplete="tel" placeholder="081234567890" maxLength={20} error={error} />
        </Block>

        {(kind.single ? [0] : [0, 1]).map((i) => (
          <Block key={`${kind.single}-${i}`} title={((i ? kind.name2Label : kind.nameLabel) ?? '').replace(/^Nama (?=Mempelai|Calon|Suami|Istri)/, '')}>
            <Field name={`people.${i}.fullName`} label={kind.single ? kind.nameLabel : 'Nama lengkap'} required maxLength={100} placeholder={i ? kind.name2Placeholder : kind.namePlaceholder} error={error} />
            {!kind.single && <Field name={`people.${i}.nickname`} label="Nama panggilan" maxLength={30} hint="Dipakai di sampul undangan." error={error} />}
            {kindKey !== 'acara' && (
              <>
                <Field name={`people.${i}.parents`} label="Nama orang tua" maxLength={200} placeholder={`${i ? 'Putri' : 'Putra'} pertama dari Bapak ... & Ibu ...`} error={error} className={kind.single ? '' : 'sm:col-span-2'} />
                <Field name={`people.${i}.instagram`} label="Instagram" maxLength={200} placeholder="@namaakun" error={error} />
              </>
            )}
          </Block>
        ))}

        {(two ? [0, 1] : [0]).map((i) => (
          <Block key={`${kindKey}-${i}`} title={i ? (kindKey === 'wedding' ? 'Acara resepsi' : 'Acara kedua') : kindKey === 'wedding' ? 'Acara akad atau pemberkatan' : 'Waktu dan tempat'}>
            <Field name={`events.${i}.name`} label="Nama acara" required maxLength={80} defaultValue={eventNames(kindKey)[i]} error={error} />
            <Field name={`events.${i}.date`} label="Tanggal" required type="date" min={today} error={error} />
            <Field name={`events.${i}.startTime`} label="Jam mulai" required type="time" error={error} />
            <Field name={`events.${i}.endTime`} label="Jam selesai" type="time" hint="Kosongkan bila sampai selesai." error={error} />
            <Field name={`events.${i}.location`} label="Lokasi" required multiline maxLength={500} placeholder="Nama gedung dan alamat lengkap" error={error} className="sm:col-span-2" />
            <Field name={`events.${i}.mapsUrl`} label="Tautan Google Maps" type="url" maxLength={1000} placeholder="https://maps.app.goo.gl/..." error={error} className="sm:col-span-2" />
          </Block>
        ))}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-1">
          <label className="flex items-center gap-2 text-sm font-medium text-[#3A2508]">
            <input type="checkbox" checked={two} onChange={(e) => setTwo(e.target.checked)} className="size-4 accent-[#3A2508]" />
            {kindKey === 'wedding' ? 'Ada acara resepsi' : 'Ada acara kedua'}
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-[#3A2508]">
            Zona waktu
            <select name="timezone" defaultValue="Asia/Jakarta" className="rounded-lg border border-[#3A2508]/20 bg-white px-3 py-2 text-sm">
              {TIMEZONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
        </div>

        <Block title="Rekening untuk hadiah" note="Boleh dilewati. Nomor rekening akan tampil di undangan.">
          {[0, 1].map((i) => (
            <div key={i} className="grid content-start gap-4">
              <Field name={`accounts.${i}.bankName`} label={`Bank ${i + 1}`} maxLength={40} placeholder="BCA, Mandiri, BRI" error={error} />
              <Field name={`accounts.${i}.accountNumber`} label="Nomor rekening" inputMode="numeric" maxLength={40} error={error} />
              <Field name={`accounts.${i}.accountName`} label="Atas nama" maxLength={80} error={error} />
            </div>
          ))}
        </Block>

        <Block title="Alamat kirim kado" note="Boleh dilewati. Alamat ini akan tampil di undangan.">
          <Field name="giftAddress" label="Alamat" multiline maxLength={500} error={error} className="sm:col-span-2" />
          <Field name="giftRecipient" label="Penerima" maxLength={80} error={error} />
          <Field name="giftWhatsapp" label="WhatsApp penerima" type="tel" inputMode="tel" maxLength={20} error={error} />
          <Field name="note" label={store ? 'Catatan' : 'Catatan untuk admin'} multiline maxLength={1000} placeholder="Misalnya lagu, warna, atau permintaan khusus" error={error} className="sm:col-span-2" />
        </Block>

        {/* Jebakan robot: tidak terlihat dan dilewati tombol Tab */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <aside className="space-y-4 rounded-2xl border border-[#3A2508]/10 bg-white p-5 lg:sticky lg:top-20">
        <h2 className="text-lg font-bold tracking-tight text-[#3A2508]">Template</h2>
        {selected ? (
          <div className="flex gap-3 lg:block">
            <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-[#FFF3CF] lg:w-full">
              {selected.previewImage
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={selected.previewImage} alt="" className="absolute inset-0 size-full object-cover" />
                : <ImageOff className="absolute inset-0 m-auto size-6 text-[#9A8A6E]" />}
            </div>
            <div className="min-w-0 lg:mt-3">
              <p className="font-semibold text-[#22180A]">{selected.name}</p>
              <p className="text-sm text-[#6B5A40]">{price(selected.price)}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-[#6B5A40]">Belum dipilih. Kalau masih bingung, lewati saja. {store ? contacts[0].name : 'Admin'} akan membantu memilihkan.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setPicking(true)} className={plainButton}>{selected ? 'Ganti template' : 'Pilih template'}</button>
          {selected && <button type="button" onClick={() => setTemplateId('')} className="px-3 py-2.5 text-sm font-medium text-[#6B5A40] hover:underline">Batalkan pilihan</button>}
        </div>

        <div className="space-y-3 border-t border-[#3A2508]/10 pt-4">
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error.field ? 'Periksa isian Anda: ' : ''}{error.message}</p>}
          <button type="submit" disabled={isPending} className={store ? storeButton : `${goldButton} w-full`} style={store && { background: store.color, color: readableOn(store.color) }}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Kirim pesanan
          </button>
          {store ? (
            <p className="text-xs leading-relaxed text-[#6B5A40]">
              Pesanan masuk ke {contacts[0].name}, dan WhatsApp terbuka dengan isian Anda. Dengan mengirim, Anda menyetujui{' '}
              <Link href="/kebijakan-privasi" target="_blank" className="font-semibold underline underline-offset-2">kebijakan privasi</Link> kami.
            </p>
          ) : (
            <p className="text-xs leading-relaxed text-[#6B5A40]">
              Foto dikirim lewat WhatsApp setelah ini. Dengan mengirim, Anda menyetujui{' '}
              <Link href="/kebijakan-privasi" target="_blank" className="font-semibold underline underline-offset-2">kebijakan privasi</Link> kami.
            </p>
          )}
          {contacts[0] && <p className="text-xs text-[#6B5A40]">Butuh bantuan? <a href={waLink(contacts[0].number)} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">WhatsApp {formatWhatsapp(contacts[0].number)}</a></p>}
        </div>
      </aside>

      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-4xl">
          <DialogTitle>Pilih template {kind.label}</DialogTitle>
          <DialogDescription>Klik salah satu untuk memilihnya.</DialogDescription>
          <div className="min-w-0">
            <TemplatePicker templates={kindTemplates.length ? kindTemplates : templates} value={templateId} onChange={(id) => { setTemplateId(id); setPicking(false) }} />
          </div>
        </DialogContent>
      </Dialog>
    </form>
  )
}
