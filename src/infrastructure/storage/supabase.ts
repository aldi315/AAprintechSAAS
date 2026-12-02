import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase Storage — hanya untuk media lama (provider 'supabase').
 * Upload baru memakai infrastructure/storage/files (Garage / folder lokal).
 *
 * Client dibuat saat dibutuhkan: bila env Supabase tidak diisi, fungsi ini
 * mengembalikan null alih-alih membuat modul gagal di-import.
 */
export const BUCKET_NAME = process.env.SUPABASE_BUCKET ?? 'undangandigital'

let client: SupabaseClient | null | undefined

export function getSupabaseServerClient(): SupabaseClient | null {
  if (client !== undefined) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  // service_role untuk operasi server; isolasi tenant dijaga oleh guard aplikasi
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const configured = url && key && !url.includes('placeholder') && key !== 'build-placeholder'
  client = configured ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
  return client
}

/** Hapus file media lama dari Supabase. Return false bila gagal / tidak terkonfigurasi. */
export async function removeSupabaseFile(fileUrl: string): Promise<boolean> {
  const supabase = getSupabaseServerClient()
  const [, storagePath] = fileUrl.split(`/public/${BUCKET_NAME}/`)
  if (!supabase || !storagePath) return false
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath])
  if (error) console.error('[removeSupabaseFile]', error)
  return !error
}
