import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { siteUrl } from '@/lib/site-url'
import { templatePreviewPath } from '@/lib/template-slug'
import { isLocked } from '@/core/entities/subscription.entity'
import { isReservedSlug } from '@/lib/reseller-store'
import { getPublicVideoDesigns } from '@/application/queries/video-design.queries'
import { STORY_FILTERS } from '@/lib/story-filters'

// Template dan reseller dibaca dari database (tidak tersedia saat build)
export const dynamic = 'force-dynamic'

/** Halaman publik saja: undangan pelanggan tidak pernah dimasukkan. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [templates, resellers, prints, videos] = await Promise.all([
    prisma.template.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' }, select: { name: true } }),
    prisma.reseller.findMany({ select: { slug: true, subscriptionStatus: true } }),
    prisma.printDesign.findMany({ where: { active: true }, select: { slug: true } }),
    getPublicVideoDesigns(),
  ])
  const previews = [...new Set(templates.map((t) => templatePreviewPath(t.name)))]
  const stores = resellers.filter((r) => !isLocked(r) && /^[a-z0-9-]{3,}$/.test(r.slug) && !isReservedSlug(r.slug))

  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/undangan-cetak`, changeFrequency: 'weekly', priority: 0.8 },
    ...(videos.length > 0 ? [{ url: `${base}/undangan-video`, changeFrequency: 'weekly' as const, priority: 0.8 }] : []),
    { url: `${base}/filter-selfie`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/form`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/register`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/syarat-ketentuan`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/kebijakan-privasi`, changeFrequency: 'yearly', priority: 0.2 },
    ...stores.map((r) => ({ url: `${base}/${r.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...prints.map((p) => ({ url: `${base}/undangan-cetak/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...videos.map((v) => ({ url: `${base}/undangan-video/${v.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...STORY_FILTERS.map((f) => ({ url: `${base}/filter-selfie/${f.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...previews.map((path) => ({ url: `${base}${path}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}
