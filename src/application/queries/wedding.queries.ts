/**
 * APPLICATION QUERIES — Wedding Queries (reseller-scoped)
 */
import type { WeddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { activeUntil } from '@/lib/active-period'

export interface WeddingListItem {
  id: string
  slug: string
  brideName: string
  groomName: string
  status: string
  viewCount: number
  eventsCount: number
  guestsCount: number
  templateName: string
  templatePreview: string | null
  customerName: string | null
  publishedAt: string | null
  /** Akhir masa aktif; null bila belum terbit atau gratis */
  activeUntil: string | null
  price: number
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export interface WeddingDetail {
  id: string
  slug: string
  brideName: string
  groomName: string
  status: string
  timezone: string
  coverImage: string | null
  musicUrl: string | null
  location: string | null
  mapsUrl: string | null
  metaTitle: string | null
  metaDescription: string | null
  ogImage: string | null
  gallery: unknown[]
  templateId: string
  template: { id: string; name: string }
  price: number
  paidAt: string | null
  events: Array<{
    id: string
    name: string
    startTime: string
    endTime: string | null
    location: string | null
    mapsUrl: string | null
    dresscode: string | null
    note: string | null
  }>
}

export async function getWeddingsByReseller(
  scope: WeddingScope,
  page = 1,
  perPage = 10,
  search = '',
): Promise<{ items: WeddingListItem[]; total: number; totalPages: number }> {
  const skip = (page - 1) * perPage
  const where: any = {
    ...scope,
    ...(search ? {
      OR: [
        { brideName: { contains: search, mode: 'insensitive' } },
        { groomName: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ],
    } : {}),
  }

  const [weddings, total] = await Promise.all([
    prisma.wedding.findMany({
      where,
      skip,
      take: perPage,
      orderBy: { createdAt: 'desc' },
      include: {
        template: { select: { name: true, previewImage: true } },
        customer: { select: { name: true } },
        events: { select: { startTime: true, endTime: true } },
        _count: { select: { events: true, guests: true } },
      },
    }),
    prisma.wedding.count({ where }),
  ])

  return {
    items: weddings.map((w: any) => ({
      id: w.id,
      slug: w.slug,
      brideName: w.brideName,
      groomName: w.groomName,
      status: w.status,
      viewCount: w.viewCount,
      eventsCount: w._count.events,
      guestsCount: w._count.guests,
      templateName: w.template?.name ?? '-',
      templatePreview: w.template?.previewImage ?? null,
      customerName: w.customer?.name ?? null,
      publishedAt: w.publishedAt?.toISOString() ?? null,
      activeUntil: activeUntil(w)?.toISOString() ?? null,
      price: w.price,
      paidAt: w.paidAt?.toISOString() ?? null,
      createdAt: w.createdAt.toISOString(),
      updatedAt: w.updatedAt.toISOString(),
    })),
    total,
    totalPages: Math.ceil(total / perPage),
  }
}

export async function getWeddingById(scope: WeddingScope, weddingId: string): Promise<WeddingDetail | null> {
  const w = await prisma.wedding.findFirst({
    where: { id: weddingId, ...scope },
    include: {
      template: { select: { id: true, name: true } },
      events: { orderBy: { startTime: 'asc' } },
    },
  })
  if (!w) return null

  return {
    id: w.id,
    slug: w.slug,
    brideName: w.brideName,
    groomName: w.groomName,
    status: w.status,
    timezone: w.timezone,
    coverImage: w.coverImage,
    musicUrl: w.musicUrl,
    location: w.location,
    mapsUrl: w.mapsUrl,
    metaTitle: w.metaTitle,
    metaDescription: w.metaDescription,
    ogImage: w.ogImage,
    gallery: Array.isArray(w.gallery) ? w.gallery : [],
    templateId: w.templateId,
    template: w.template,
    price: w.price,
    paidAt: w.paidAt?.toISOString() ?? null,
    events: w.events.map((e: any) => ({
      id: e.id,
      name: e.name,
      startTime: e.startTime.toISOString(),
      endTime: e.endTime?.toISOString() ?? null,
      location: e.location,
      mapsUrl: e.mapsUrl,
      dresscode: e.dresscode,
      note: e.note,
    })),
  }
}

/**
 * Harga publik dipakai untuk tenant AA Printech dan untuk semua pelanggan (role MEMBER),
 * termasuk pelanggan milik reseller. Harga reseller hanya untuk reseller yang membuat undangan sendiri.
 */
type PriceAudience = { role?: string }
const usesPublicPrice = (isPlatform: boolean, who?: PriceAudience) => isPlatform || who?.role === 'MEMBER'

/** Template aktif beserta harga yang berlaku untuk pengguna ini. */
export async function getTemplateOptions(resellerId?: string, who?: PriceAudience) {
  const [templates, isPlatform] = await Promise.all([
    prisma.template.findMany({
      where: { active: true },
      select: { id: true, name: true, category: true, price: true, resellerPrice: true, previewImage: true },
      orderBy: { name: 'asc' },
    }),
    resellerId ? isPlatformTenant(resellerId) : Promise.resolve(true),
  ])
  const publicPrice = usesPublicPrice(isPlatform, who)
  return templates.map((t: any) => ({ ...t, price: publicPrice ? t.price : t.resellerPrice }))
}

/** Tenant milik Super Admin = AA Printech (pelanggannya membayar harga publik). */
export async function isPlatformTenant(resellerId: string): Promise<boolean> {
  const tenant = await prisma.reseller.findFirst({
    where: { id: resellerId },
    select: { owner: { select: { role: true } } },
  })
  return tenant?.owner?.role === 'SUPER_ADMIN'
}

/** Harga undangan untuk template tertentu, sesuai tenant dan pengguna yang membuat/mengubahnya. */
export async function priceForTemplate(resellerId: string, templateId: string, who?: PriceAudience): Promise<number> {
  const [template, isPlatform] = await Promise.all([
    prisma.template.findFirst({ where: { id: templateId }, select: { price: true, resellerPrice: true } }),
    isPlatformTenant(resellerId),
  ])
  if (!template) return 0
  return usesPublicPrice(isPlatform, who) ? template.price : template.resellerPrice
}

/** Tenant AA Printech: tenant tertua milik Super Admin, tempat pendaftar publik bergabung. */
export async function getPlatformTenant(): Promise<{ id: string; slug: string } | null> {
  return prisma.reseller.findFirst({
    where: { deletedAt: null, owner: { role: 'SUPER_ADMIN' } },
    orderBy: { createdAt: 'asc' },
    select: { id: true, slug: true },
  })
}
