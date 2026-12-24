/**
 * Form pemesanan undangan (/form): aturan isian, dan cara isian itu masuk ke desain undangan.
 * Murni data, dipakai server dan client.
 */
import { eventTooFar } from '@/lib/active-period'
import { z } from 'zod'
import { EVENT_KINDS, joinNames, type EventKind } from '@/lib/event-kinds'
import { TIMEZONES, fromLocalParts, tzLabel } from '@/lib/event-time'
import { formatWhatsapp, normalizeWhatsapp } from '@/lib/phone'

const text = (max: number) => z.string().trim().max(max, `Maksimal ${max} huruf.`).default('')
const required = (label: string, max: number) =>
  z.string({ error: `${label} wajib diisi.` }).trim().min(2, `${label} wajib diisi.`).max(max, `Maksimal ${max} huruf.`)

/** "@andi", "instagram.com/andi", atau tautan lengkap → "andi" */
export function instagramHandle(raw: string): string {
  const found = raw.trim().match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([\w.]+)/i)?.[1] ?? raw.trim().replace(/^@/, '')
  return /^[\w.]{1,30}$/.test(found) ? found : ''
}

const Person = z.object({
  fullName: required('Nama lengkap', 100),
  nickname: text(30),
  parents: text(200),
  instagram: text(200).refine((v) => !v || instagramHandle(v), 'Isi nama akun Instagram, misalnya @andipratama.'),
})

const Event = z.object({
  name: required('Nama acara', 80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib diisi.'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Jam mulai wajib diisi.'),
  endTime: z.string().regex(/^(\d{2}:\d{2})?$/, 'Jam selesai tidak valid.').default(''),
  location: required('Lokasi', 500),
  mapsUrl: text(1000).refine((v) => !v || /^https?:\/\/\S+$/i.test(v), 'Tautan lokasi harus diawali https://'),
})

const Account = z.object({ bankName: text(40), accountNumber: text(40), accountName: text(80) })

export const OrderSchema = z
  .object({
    customerName: required('Nama pemesan', 80),
    whatsapp: z.string().transform(normalizeWhatsapp).refine(Boolean, 'Nomor WhatsApp tidak valid. Contoh: 081234567890'),
    kind: z.enum(Object.keys(EVENT_KINDS) as [EventKind, ...EventKind[]]),
    templateId: text(60),
    people: z.array(Person).min(1).max(2),
    timezone: z.enum(TIMEZONES.map((t) => t.value) as [string, ...string[]]),
    events: z.array(Event).min(1).max(2),
    accounts: z.array(Account).max(2).default([]),
    giftAddress: text(500),
    giftRecipient: text(80),
    giftWhatsapp: text(30),
    note: text(1000),
  })
  .superRefine((o, ctx) => {
    if (!EVENT_KINDS[o.kind].single && o.people.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['people', 1, 'fullName'], message: 'Nama lengkap wajib diisi.' })
    }
    o.events.forEach((e, i) => {
      const start = fromLocalParts(e.date, e.startTime, o.timezone)
      if (!start) return ctx.addIssue({ code: 'custom', path: ['events', i, 'date'], message: 'Tanggal atau jam tidak valid.' })
      if (start.getTime() < Date.now() - 86_400_000) {
        ctx.addIssue({ code: 'custom', path: ['events', i, 'date'], message: 'Tanggal acara sudah lewat.' })
      } else if (eventTooFar([{ startTime: start }], null)) {
        ctx.addIssue({ code: 'custom', path: ['events', i, 'date'], message: 'Tanggal acara paling jauh 2 tahun dari sekarang. Periksa lagi tahunnya.' })
      }
      if (e.endTime && e.endTime <= e.startTime) {
        ctx.addIssue({ code: 'custom', path: ['events', i, 'endTime'], message: 'Jam selesai harus setelah jam mulai.' })
      }
    })
    o.accounts.forEach((a, i) => {
      if (!a.bankName && !a.accountNumber && !a.accountName) return
      for (const [key, label] of [['bankName', 'Nama bank'], ['accountNumber', 'Nomor rekening'], ['accountName', 'Atas nama']] as const) {
        if (!a[key]) ctx.addIssue({ code: 'custom', path: ['accounts', i, key], message: `${label} wajib diisi.` })
      }
      if (a.accountNumber && !/^[\d\s.-]{5,40}$/.test(a.accountNumber)) {
        ctx.addIssue({ code: 'custom', path: ['accounts', i, 'accountNumber'], message: 'Nomor rekening hanya berisi angka.' })
      }
    })
  })
  .transform((o) => ({
    ...o,
    people: EVENT_KINDS[o.kind].single ? o.people.slice(0, 1) : o.people,
    accounts: o.accounts.filter((a) => a.accountNumber),
  }))

export type OrderInput = z.input<typeof OrderSchema>
export type OrderData = z.output<typeof OrderSchema>

export const orderTitle = (o: OrderData) => joinNames(...o.people.map((p) => p.nickname || p.fullName))

export interface OrderSection { title: string; rows: [label: string, value: string][] }

/** Isian untuk ditampilkan ke admin; kolom kosong tidak ikut */
export function orderSections(o: OrderData, templateName: string): OrderSection[] {
  const kind = EVENT_KINDS[o.kind]
  const wa = normalizeWhatsapp(o.giftWhatsapp)
  const sections: OrderSection[] = [
    { title: 'Pemesan', rows: [['Nama', o.customerName], ['WhatsApp', formatWhatsapp(o.whatsapp)], ['Jenis acara', kind.label], ['Template', templateName]] },
    ...o.people.map((p, i): OrderSection => ({
      title: (i ? kind.name2Label : kind.nameLabel) ?? 'Nama',
      rows: [['Nama lengkap', p.fullName], ['Panggilan', p.nickname], ['Orang tua', p.parents], ['Instagram', p.instagram && `@${instagramHandle(p.instagram)}`]],
    })),
    ...o.events.map((e): OrderSection => ({
      title: e.name,
      rows: [
        ['Tanggal', new Date(`${e.date}T00:00:00Z`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })],
        ['Jam', `${e.startTime} - ${e.endTime || 'selesai'} ${tzLabel(o.timezone)}`],
        ['Lokasi', e.location],
        ['Tautan lokasi', e.mapsUrl],
      ],
    })),
    { title: 'Hadiah', rows: [
      ...o.accounts.map((a, i): [string, string] => [`Rekening ${i + 1}`, `${a.bankName} ${a.accountNumber} a.n. ${a.accountName}`]),
      ['Alamat kado', o.giftAddress], ['Penerima', o.giftRecipient], ['WhatsApp penerima', wa ? formatWhatsapp(wa) : o.giftWhatsapp],
    ] },
    { title: 'Catatan', rows: [['Catatan', o.note]] },
  ]
  return sections.map((s) => ({ ...s, rows: s.rows.filter(([, v]) => v) })).filter((s) => s.rows.length)
}

/** Isian sebagai teks biasa: disalin admin, atau dikirim ke WhatsApp reseller */
export const orderText = (sections: OrderSection[]) =>
  sections.map((s) => [s.title.toUpperCase(), ...s.rows.map(([k, v]) => `${k}: ${v}`)].join('\n')).join('\n\n')

interface Section { type: string; enabled: boolean; props: Record<string, unknown> }

/**
 * Masukkan isian ke bagian-bagian desain. Data contoh bawaan template (orang tua, rekening, alamat)
 * selalu diganti atau dikosongkan, supaya tidak ada nomor rekening contoh yang ikut terbit.
 */
export function fillSections<T extends Section>(sections: T[], o: OrderData): T[] {
  const [first, second] = o.people
  const hasGift = o.accounts.length > 0 || Boolean(o.giftAddress)
  const giftWa = normalizeWhatsapp(o.giftWhatsapp)

  return sections.map((s) => {
    const set = (props: Record<string, unknown>, enabled = s.enabled): T => ({ ...s, enabled, props: { ...s.props, ...props } })
    if (s.type.startsWith('cover')) return 'dateText' in s.props ? set({ dateText: '' }) : s
    if (s.type.startsWith('couple')) {
      return set({
        groomFullName: first.fullName, groomParents: first.parents, groomInstagram: instagramHandle(first.instagram), groomWhatsapp: '',
        brideFullName: second?.fullName ?? '', brideParents: second?.parents ?? '', brideInstagram: instagramHandle(second?.instagram ?? ''), brideWhatsapp: '',
      })
    }
    if (s.type.startsWith('gift')) {
      const ownWa = 'whatsappNumber' in s.props
      const address = [o.giftAddress, !ownWa && o.giftAddress && giftWa && `WhatsApp: ${formatWhatsapp(giftWa)}`].filter(Boolean).join('\n')
      return set({ accounts: o.accounts, giftAddress: address, giftRecipient: o.giftRecipient, ...(ownWa ? { whatsappNumber: giftWa } : {}) }, s.enabled && hasGift)
    }
    if (s.type.startsWith('closing')) return set({ names: '', groomFamily: '', brideFamily: '', alsoInviting: '' })
    return s
  })
}
