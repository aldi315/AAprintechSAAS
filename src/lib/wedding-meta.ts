import { displayNames, eventKindOf } from './event-kinds'

/**
 * Helper undangan yang dipakai bersama form (client) & server action:
 * slug otomatis dari nama mempelai dan teks SEO / social sharing otomatis.
 */

/** "Andi Pratama!" → "andi-pratama" */
/** Path publik undangan, mis. /invitation/andi-sinta */
export const invitationPath = (slug: string) => `/invitation/${slug}`

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

const firstName = (name: string) => slugify(name.trim().split(/\s+/)[0] ?? '')

/** Slug utama dari nama: "andi-sinta" (pria dulu, seperti demo) */
export function baseSlug(groomName: string, brideName: string): string {
  return [firstName(groomName), firstName(brideName)].filter(Boolean).join('-')
}

/** Kandidat slug berurutan dari yang paling disukai; dipakai untuk rekomendasi yang belum terpakai */
export function slugCandidates(groomName: string, brideName: string, year = new Date().getFullYear()): string[] {
  const g = firstName(groomName)
  const b = firstName(brideName)
  if (!g && !b) return []
  if (!b || !g) {
    // Acara satu orang: levi, levi-ana, levi-2026, levi-2 …
    const one = g || b
    const list = [one, slugify(groomName || brideName), `${one}-${year}`]
    for (let i = 2; i <= 9; i++) list.push(`${one}-${i}`)
    return [...new Set(list)].filter((s) => s.length >= 3)
  }
  const list = [
    `${g}-${b}`,
    `${b}-${g}`,
    `${g}-dan-${b}`,
    `${g}${b}`,
    `${g}-${b}-${year}`,
    `${g}-${b}-wedding`,
    `the-wedding-of-${g}-${b}`,
    `${slugify(groomName)}-${slugify(brideName)}`,
  ]
  for (let i = 2; i <= 9; i++) list.push(`${g}-${b}-${i}`)
  return [...new Set(list.map((s) => s.replace(/-+/g, '-').replace(/^-|-$/g, '')))].filter((s) => s.length >= 3)
}

/** Judul & deskripsi untuk SEO dan pratinjau WhatsApp, menyesuaikan jenis acara dari nama template */
export function autoMeta(groomName: string, brideName: string, templateName = ''): { metaTitle: string; metaDescription: string } {
  const kind = eventKindOf(templateName)
  // Acara satu orang memakai nama lengkap; acara pasangan memakai nama depan "Andi & Sinta"
  const short = kind.single || !brideName.trim() ? groomName.trim() : displayNames(groomName, brideName)
  const full = displayNames(groomName, brideName, { full: true })
  return { metaTitle: kind.metaTitle(short), metaDescription: kind.metaDescription(full) }
}
