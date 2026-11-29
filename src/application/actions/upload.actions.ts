'use server'

import { requireSuperAdmin } from '@/lib/session'
import { listFiles, saveFile } from '@/infrastructure/storage/files'

export async function uploadImage(formData: FormData) {
  await requireSuperAdmin()
  try {
    const file = formData.get('file') as File
    if (!file) {
      throw new Error('No file provided')
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    // Buat nama file unik
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '')
    const filename = `${uniqueSuffix}-${originalName}`

    const url = await saveFile(filename, buffer, file.type || undefined)

    return { success: true, url }
  } catch (error: any) {
    console.error('Error uploading image:', error)
    return { success: false, error: error.message || 'Failed to upload image' }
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
