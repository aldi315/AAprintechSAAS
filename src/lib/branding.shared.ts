/**
 * Konstanta branding yang aman diimpor dari client component (tanpa Prisma).
 */
export const BRANDING_KEYS = {
  logo: 'branding.logoUrl',
  favicon: 'branding.faviconUrl',
} as const

export const DEFAULT_BRANDING = {
  logoUrl: '/brand/aaprintech-logo.webp',
  faviconUrl: '/favicon.ico',
}

export type Branding = typeof DEFAULT_BRANDING
