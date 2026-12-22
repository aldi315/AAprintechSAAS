/**
 * Kenali file audio dari isi file (magic bytes), sama seperti image-sniff.ts.
 * Tipe & ekstensi yang disimpan selalu berasal dari sini, bukan dari nama file.
 */
import { sniffImage, PHOTO_MIMES, type SniffedImage } from './image-sniff'

export type SniffedFile = SniffedImage & { kind: 'image' | 'audio' }

/** Batas ukuran lagu. Selaras dengan bodySizeLimit di next.config.ts (16mb). */
export const MAX_AUDIO_SIZE = 15 * 1024 * 1024
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const at = (buf: Buffer, text: string, offset = 0) =>
  buf.length >= offset + text.length && buf.toString('latin1', offset, offset + text.length) === text

export function sniffAudio(buf: Buffer): SniffedImage | null {
  // MP3: tag ID3 di depan, atau langsung frame MPEG (sync 11 bit, layer ≠ 00)
  if (at(buf, 'ID3')) return { mime: 'audio/mpeg', ext: 'mp3' }
  if (buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x06) !== 0) {
    return { mime: 'audio/mpeg', ext: 'mp3' }
  }
  // M4A / AAC dalam kontainer MP4
  if (at(buf, 'ftyp', 4) && ['M4A ', 'M4B ', 'mp42', 'isom', 'iso2', 'dash'].some((b) => at(buf, b, 8))) {
    return { mime: 'audio/mp4', ext: 'm4a' }
  }
  if (at(buf, 'OggS')) return { mime: 'audio/ogg', ext: 'ogg' }
  if (at(buf, 'RIFF') && at(buf, 'WAVE', 8)) return { mime: 'audio/wav', ext: 'wav' }
  return null
}

/** Foto (JPG/PNG/WEBP/GIF) atau lagu (MP3/M4A/OGG/WAV); selain itu null */
export function sniffMedia(buf: Buffer): SniffedFile | null {
  const image = sniffImage(buf)
  if (image && PHOTO_MIMES.includes(image.mime)) return { ...image, kind: 'image' }
  const audio = sniffAudio(buf)
  if (audio) return { ...audio, kind: 'audio' }
  return null
}

export const MEDIA_FORMAT_ERROR = 'Format file tidak diizinkan. Gunakan foto JPG/PNG/WEBP/GIF (maks 5MB) atau lagu MP3/M4A/OGG/WAV (maks 15MB).'

/** Pesan error ukuran, atau null bila ukurannya sesuai jenis file */
export function sizeError(kind: 'image' | 'audio', size: number): string | null {
  if (kind === 'audio' && size > MAX_AUDIO_SIZE) return 'Ukuran lagu maksimal 15MB.'
  if (kind === 'image' && size > MAX_IMAGE_SIZE) return 'Ukuran foto maksimal 5MB.'
  return null
}
