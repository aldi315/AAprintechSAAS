'use server'
/**
 * Server Actions — Mode Pemeliharaan (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { setMaintenanceMode } from '@/lib/maintenance'
import { logActivity } from '@/lib/activity'

export async function setMaintenanceModeAction(on: boolean): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  try {
    await setMaintenanceMode(on === true)
  } catch (err) {
    console.error('[setMaintenanceModeAction]', err)
    return { success: false, error: 'Mode pemeliharaan gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', `Mode pemeliharaan ${on === true ? 'dinyalakan' : 'dimatikan'}`)
  revalidatePath('/admin/settings')
  return { success: true }
}
