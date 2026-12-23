/**
 * SHARED LIB — Mode Pemeliharaan (diatur Super Admin di /admin/settings).
 *
 * Saat aktif, hanya Super Admin yang bisa memakai dashboard; pendaftaran juga ditutup.
 * Undangan yang sudah terbit, katalog, dan notifikasi pembayaran tetap berjalan.
 * Dibaca dari proxy di setiap request dashboard, jadi hasilnya disimpan sebentar di memori.
 */
import { prisma } from '@/lib/prisma'

export const MAINTENANCE_KEY = 'maintenance_mode'
const CACHE_MS = 10_000

const store = globalThis as unknown as { __maintenance?: { value: boolean; until: number } }

export async function isMaintenanceMode(): Promise<boolean> {
  if (store.__maintenance && store.__maintenance.until > Date.now()) return store.__maintenance.value
  let value = false
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: MAINTENANCE_KEY } })
    value = row?.value === 'on'
  } catch (err) {
    // Gangguan database tidak boleh mengunci semua pengguna
    console.error('[maintenance] gagal membaca SiteSetting, dianggap nonaktif:', err)
  }
  store.__maintenance = { value, until: Date.now() + CACHE_MS }
  return value
}

export async function setMaintenanceMode(on: boolean): Promise<void> {
  const value = on ? 'on' : 'off'
  await prisma.siteSetting.upsert({
    where: { key: MAINTENANCE_KEY },
    create: { key: MAINTENANCE_KEY, value },
    update: { value },
  })
  store.__maintenance = undefined
}
