/**
 * Nama file unggahan: <awalan>__<nama-asli>__<acak>.<ext>
 * Nama asli ikut disimpan supaya lagu bisa dikenali saat dipilih lagi.
 */
import { slugify } from './wedding-meta'

export function mediaFilename(prefix: string, originalName: string, unique: string, ext: string): string {
  const name = slugify(originalName.replace(/\.[a-z0-9]{2,5}$/i, '')) || 'file'
  return `${prefix}__${name}__${unique}.${ext}`
}

/** Nama yang enak dibaca dari URL file, mis. "Classical True Love 3" */
export function mediaTitle(url: string): string {
  let file = url.split('?')[0].split('/').pop() ?? ''
  try { file = decodeURIComponent(file) } catch { /* biarkan apa adanya */ }
  const base = file.replace(/\.[a-z0-9]{2,5}$/i, '')
  const named = base.split('__')
  if (named.length === 3) return capitalize(named[1].replace(/-/g, ' '))
  // Lagu lama yang diunggah admin sebelum nama asli disimpan: music-<waktu>-<acak>
  const old = base.match(/^music-(\d{13})-\d+$/)
  if (old) {
    return `Lagu ${new Date(Number(old[1])).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })}`
  }
  return capitalize(base.replace(/[-_+]+/g, ' ').trim()) || 'Tanpa nama'
}

const capitalize = (s: string) => s.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase())

/** Lagu yang diunggah admin lewat halaman desain template (hanya admin yang bisa membuat nama ini) */
export const isAdminSongFile = (name: string) => /^music-\d{13}-\d+(__[a-z0-9-]+__admin)?\.[a-z0-9]+$/.test(name)
