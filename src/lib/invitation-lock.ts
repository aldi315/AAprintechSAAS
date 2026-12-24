/**
 * SHARED LIB — Kunci undangan untuk reseller & pelanggan (aman dipakai di client).
 * Satu pembayaran = satu undangan untuk satu orang. Undangan yang sudah dibayar atau terbit tidak boleh
 * dipakai ulang untuk pelanggan atau acara lain. Super Admin tidak terkena kunci ini.
 */
type Moment = Date | string | null

export interface LockState {
  status: string
  paidAt: Moment
  /** Tetap terisi walau admin menariknya kembali menjadi draft */
  publishedAt: Moment
}

export const restricted = (role: string | undefined) => role !== 'SUPER_ADMIN'

/** Pernah terbit: tautannya sudah bisa beredar, jadi alamatnya tidak berubah lagi */
export const slugLocked = (w: LockState) => w.status === 'PUBLISHED' || Boolean(w.publishedAt)

/** Nama & jenis acara */
export const namesLocked = (w: LockState) => Boolean(w.paidAt) || slugLocked(w)

export const NAMES_LOCKED = 'Undangan ini sudah dibayar atau terbit, jadi namanya tidak bisa diganti. Buat undangan baru untuk orang lain, atau hubungi admin bila ada salah ketik.'
export const SLUG_LOCKED = 'Undangan ini sudah terbit, jadi alamatnya tidak bisa diganti. Hubungi admin bila perlu.'
export const KIND_LOCKED = 'Undangan ini sudah dibayar atau terbit, jadi hanya bisa memakai template untuk jenis acara yang sama. Buat undangan baru untuk acara lain.'
export const EVENTS_LOCKED = 'Acara di undangan ini sudah selesai, jadi tanggal dan jamnya tidak bisa diganti. Buat undangan baru untuk acara berikutnya, atau hubungi admin.'

const plain = (text: string) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const wordsOf = (name: string) => {
  const all = plain(name).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const long = all.filter((w) => w.length > 2)
  return long.length ? long : all
}
/** Nama lengkap memuat seluruh nama undangan: "Andi" → "Andi Pratama, S.T." */
const isFullNameOf = (value: string, name: string) => wordsOf(name).every((w) => plain(value).includes(w))
/** Panggilan memuat sebagian: "Andi Pratama" → "Andi" */
const mentions = (value: string, name: string) => !wordsOf(name).length || wordsOf(name).some((w) => plain(value).includes(w))

type Names = { groomName: string; brideName: string }

/** Isian desain yang menggantikan nama undangan di sampul, profil, dan penutup */
const NAME_PROPS: Record<string, (value: string, w: Names) => boolean> = {
  groomName: (v, w) => mentions(v, w.groomName),
  brideName: (v, w) => mentions(v, w.brideName),
  groomFullName: (v, w) => isFullNameOf(v, w.groomName),
  brideFullName: (v, w) => isFullNameOf(v, w.brideName),
  names: (v, w) => mentions(v, w.groomName) && mentions(v, w.brideName),
}

/** Judul sampul/hero yang bawaannya nama undangan */
const isNameTitle = (type: string, key: string) => key === 'title' && (type.startsWith('hero') || type === 'cover_minimalist')

type Section = { id: string; type: string; props?: Record<string, unknown> }

/** Isian nama yang diganti ke orang lain; null bila tidak ada. Kosong = memakai nama undangan. */
export function foreignName(next: Section[], previous: Section[], wedding: Names): string | null {
  for (const section of next) {
    const before = previous.find((s) => s.id === section.id)?.props
    for (const [key, raw] of Object.entries(section.props ?? {})) {
      const belongs = isNameTitle(section.type, key) ? NAME_PROPS.names : Object.hasOwn(NAME_PROPS, key) ? NAME_PROPS[key] : null
      const old = before?.[key]
      if (!belongs || raw === undefined || raw === null || raw === old) continue
      const value = String(raw).trim()
      // Menambah gelar atau nama belakang pada isian lama tetap boleh
      if (value && !belongs(value, wedding) && !(typeof old === 'string' && old.trim() && isFullNameOf(value, old))) return value
    }
  }
  return null
}

type EventTime = { startTime: Date; endTime: Date | null }
const DAY = 86_400_000
const minute = (d: Date | null) => (d ? Math.floor(d.getTime() / 60_000) : null)

/** Setelah semua acara selesai, waktunya tidak bisa dipindah untuk acara baru */
export function reusesEvents(next: EventTime[], previous: EventTime[], now = Date.now()): boolean {
  if (!previous.length || previous.some((e) => (e.endTime ?? e.startTime).getTime() + DAY > now)) return false
  // Mengosongkan jadwal ditolak juga, supaya tidak bisa diisi ulang setelahnya
  return !next.length || next.some((e) => !previous.some((p) => minute(p.startTime) === minute(e.startTime) && minute(p.endTime) === minute(e.endTime)))
}
