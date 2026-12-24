'use server'

import { requireSuperAdmin } from '@/lib/session'
import { listFiles, saveFile } from '@/infrastructure/storage/files'
import { sniffImage, PHOTO_MIMES } from '@/lib/image-sniff'
import { sniffAudio, MAX_AUDIO_SIZE } from '@/lib/audio-sniff'
import { mediaFilename } from '@/lib/media-name'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export async function uploadImage(formData: FormData) {
  await requireSuperAdmin()
  try {
    const file = formData.get('file') as File
    if (!file) {
      throw new Error('No file provided')
    }

    if (file.size > MAX_FILE_SIZE) return { success: false, error: 'Ukuran file maksimal 5MB.' }

    const buffer = Buffer.from(await file.arrayBuffer())
    // Tipe & ekstensi diambil dari isi file, bukan dari nama kiriman browser
    const image = sniffImage(buffer)
    if (!image || !PHOTO_MIMES.includes(image.mime)) {
      return { success: false, error: 'Format file tidak diizinkan. Gunakan JPG, PNG, WEBP, atau GIF.' }
    }
    const filename = `${Date.now()}-${Math.round(Math.random() * 1E9)}.${image.ext}`

    const url = await saveFile(filename, buffer, image.mime)

    return { success: true, url }
  } catch (error: any) {
    console.error('Error uploading image:', error)
    return { success: false, error: error.message || 'Failed to upload image' }
  }
}

/** Upload lagu (MP3/M4A/OGG/WAV, maks 15MB) untuk komponen musik di halaman desain */
export async function uploadAudio(formData: FormData) {
  await requireSuperAdmin()
  try {
    const file = formData.get('file') as File | null
    if (!file) return { success: false, error: 'File tidak ditemukan.' }
    if (file.size > MAX_AUDIO_SIZE) return { success: false, error: 'Ukuran lagu maksimal 15MB.' }

    const buffer = Buffer.from(await file.arrayBuffer())
    const audio = sniffAudio(buffer)
    if (!audio) return { success: false, error: 'Format lagu tidak dikenali. Gunakan MP3, M4A, OGG, atau WAV.' }
    // Awalan music-<waktu>-<acak> dikenali isAdminSongFile: lagu ini tampil di pilihan pelanggan
    const filename = mediaFilename(`music-${Date.now()}-${Math.round(Math.random() * 1E9)}`, file.name, 'admin', audio.ext)

    const url = await saveFile(filename, buffer, audio.mime)
    return { success: true, url }
  } catch (error) {
    console.error('Error uploading audio:', error)
    return { success: false, error: 'Gagal mengunggah lagu.' }
  }
}

export async function getPublicUploads() {
  await requireSuperAdmin()
  try {
    const files = await listFiles()

    // Sort descending by time
    files.sort((a, b) => b.modified.getTime() - a.modified.getTime())

    return { success: true, data: files.map(f => f.url) }
  } catch (error: any) {
    console.error('Error reading uploads:', error)
    return { success: false, error: error.message || 'Failed to read uploads' }
  }
}
