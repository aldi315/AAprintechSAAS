/**
 * SHARED LIB — Branding situs (logo & favicon) yang bisa diganti Super Admin.
 * Disimpan di tabel SiteSetting; bila kosong atau gagal dibaca, pakai aset bawaan.
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { BRANDING_KEYS, DEFAULT_BRANDING, type Branding } from '@/lib/branding.shared'

export { BRANDING_KEYS, DEFAULT_BRANDING, type Branding }

// cache(): satu query per request walau dipanggil dari layout dan metadata
export const getBranding = cache(async (): Promise<Branding> => {
  try {
    const rows: { key: string; value: string }[] = await (prisma as any).siteSetting.findMany({
      where: { key: { in: Object.values(BRANDING_KEYS) } },
    })
    const get = (key: string) => rows.find((r) => r.key === key)?.value || null
    return {
      logoUrl: get(BRANDING_KEYS.logo) ?? DEFAULT_BRANDING.logoUrl,
      faviconUrl: get(BRANDING_KEYS.favicon) ?? DEFAULT_BRANDING.faviconUrl,
    }
  } catch (err) {
    console.error('[branding] gagal membaca SiteSetting, memakai default:', err)
    return DEFAULT_BRANDING
  }
})
