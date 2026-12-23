import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site-url'

/**
 * Halaman undangan (/invitation/...) sengaja TIDAK diblokir di sini: bila diblokir, perayap
 * WhatsApp/Facebook bisa gagal membuat pratinjau link, dan Google tidak bisa membaca tanda
 * noindex-nya. Undangan dijauhkan dari Google lewat metadata noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/dashboard/', '/api/', '/billing', '/onboarding', '/unauthorized', '/pemeliharaan'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
