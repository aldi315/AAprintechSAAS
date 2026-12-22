/**
 * Kenali gambar dari isi file (magic bytes), bukan dari nama atau Content-Type
 * kiriman browser — keduanya bisa dipalsukan, misalnya file HTML yang diberi
 * nama foto.jpg. Ekstensi & tipe yang disimpan selalu berasal dari sini.
 */
export type SniffedImage = { mime: string; ext: string }

const startsWith = (buf: Buffer, bytes: number[], offset = 0) =>
  buf.length >= offset + bytes.length && bytes.every((b, i) => buf[offset + i] === b)

export function sniffImage(buf: Buffer): SniffedImage | null {
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return { mime: 'image/jpeg', ext: 'jpg' }
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: 'image/png', ext: 'png' }
  if (startsWith(buf, [0x47, 0x49, 0x46, 0x38])) return { mime: 'image/gif', ext: 'gif' }
  if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)) return { mime: 'image/webp', ext: 'webp' }
  if (startsWith(buf, [0x00, 0x00, 0x01, 0x00])) return { mime: 'image/x-icon', ext: 'ico' }
  return null
}

/** Foto biasa (JPG/PNG/WEBP/GIF) — format yang aman ditampilkan di undangan */
export const PHOTO_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
