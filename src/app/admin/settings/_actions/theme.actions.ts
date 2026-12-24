'use server'
/**
 * Server Actions — Warna tema dashboard (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { THEME_KEYS, normalizeHex } from '@/lib/dashboard-theme.shared'
import { logActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

export async function updateDashboardThemeAction(input: { accent: string; sidebar: string }): Promise<ActionResult> {
  await requireSuperAdmin()

  const accent = normalizeHex(input.accent)
  if (!accent) return { success: false, error: 'Warna harus berupa kode hex, misalnya #0A6CFF.' }
  if (input.sidebar !== 'dark' && input.sidebar !== 'light') {
    return { success: false, error: 'Gaya sidebar tidak dikenal.' }
  }

  try {
    const db = prisma
    await db.$transaction([
      db.siteSetting.upsert({ where: { key: THEME_KEYS.accent }, create: { key: THEME_KEYS.accent, value: accent }, update: { value: accent } }),
      db.siteSetting.upsert({ where: { key: THEME_KEYS.sidebar }, create: { key: THEME_KEYS.sidebar, value: input.sidebar }, update: { value: input.sidebar } }),
    ])
  } catch (err) {
    console.error('[updateDashboardThemeAction]', err)
    return { success: false, error: 'Tema gagal disimpan karena gangguan server.' }
  }

  await logActivity('settings.updated', 'Warna tema dashboard')
  revalidatePath('/admin', 'layout')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

export async function resetDashboardThemeAction(): Promise<ActionResult> {
  await requireSuperAdmin()
  await prisma.siteSetting.deleteMany({ where: { key: { in: Object.values(THEME_KEYS) } } })
  await logActivity('settings.updated', 'Warna tema dashboard dikembalikan ke bawaan')
  revalidatePath('/admin', 'layout')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}
