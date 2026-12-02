/**
 * SHARED LIB — Tema warna backoffice yang dipilih Super Admin (disimpan di SiteSetting).
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { DEFAULT_THEME, THEME_KEYS, parseTheme, type DashboardTheme } from '@/lib/dashboard-theme.shared'

export const getDashboardTheme = cache(async (): Promise<DashboardTheme> => {
  try {
    const rows: { key: string; value: string }[] = await (prisma as any).siteSetting.findMany({
      where: { key: { in: Object.values(THEME_KEYS) } },
    })
    const get = (key: string) => rows.find((r) => r.key === key)?.value ?? null
    return parseTheme({ accent: get(THEME_KEYS.accent), sidebar: get(THEME_KEYS.sidebar) })
  } catch (err) {
    console.error('[dashboard-theme] gagal membaca SiteSetting, memakai default:', err)
    return DEFAULT_THEME
  }
})
