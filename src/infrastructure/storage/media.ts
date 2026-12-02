import { deleteFile, filenameFromUrl } from './files'
import { removeSupabaseFile } from './supabase'

/**
 * Hapus file fisik milik satu baris Media sesuai provider-nya.
 * Return false bila file gagal dihapus (baris DB boleh tetap dihapus pemanggil).
 */
export async function removeMediaFile(media: { provider: string; fileUrl: string }): Promise<boolean> {
  if (media.provider === 'supabase') return removeSupabaseFile(media.fileUrl)
  if (media.provider === 's3' || media.provider === 'local') {
    try {
      await deleteFile(filenameFromUrl(media.fileUrl))
      return true
    } catch (err) {
      console.error('[removeMediaFile]', err)
      return false
    }
  }
  return true
}
