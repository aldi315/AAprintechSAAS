/**
 * APPLICATION QUERIES — Wedding Queries (reseller-scoped)
 */
import { joinNames } from '@/lib/event-kinds'
import type { WeddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { activeUntil } from '@/lib/active-period'
import { getOwnPrices, sellPrice } from '@/lib/reseller-price'
import { commissionOf, featureShare, type ChosenFeature } from '@/lib/features.shared'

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
  /** Harga template; fitur tambahan dihitung terpisah */
  price: number
  paidAt: string | null
  features: ChosenFeature[]
  /** Komisi reseller termasuk dari fitur; 0 untuk pelanggan karena bagian resellernya tidak boleh terlihat */
  commission: { total: number; settled: number }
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
  /** Desain Filter Selfie; null = dimatikan */
  selfieFilter: string | null
  hasCustomer: boolean
  price: number
  paidAt: string | null
  features: ChosenFeature[]
  /** Bagian reseller per fitur yang sudah dipilih; kosong untuk pelanggan */
  featureCommissions: Record<string, number>
  publishedAt: string | null
  /** Komisi reseller termasuk dari fitur; 0 untuk pelanggan karena bagian resellernya tidak boleh terlihat */
  commission: { total: number; settled: number }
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

const FEATURE_FIELDS = { feature: true, price: true, paidAt: true, resellerPercent: true } as const

/** Komisi hanya untuk pengelola, dan persennya tidak ikut dikirim ke browser */
function moneyOf(scope: WeddingScope, w: { commission: number; paidAt: Date | null; features: (ChosenFeature & { resellerPercent: number })[] }) {
  return {
    commission: scope.customerId ? { total: 0, settled: 0 } : commissionOf(w),
    features: w.features.map(({ feature, price, paidAt }) => ({ feature, price, paidAt })),
  }
}

/** Semua undangan untuk kotak pilihan, tanpa batas jumlah supaya undangan yang sedang dibuka selalu ada di daftar */
export async function getWeddingOptions(scope: WeddingScope): Promise<{ id: string; label: string }[]> {
  const weddings = await prisma.wedding.findMany({
    where: scope as any,
    orderBy: { createdAt: 'desc' },
    select: { id: true, slug: true, groomName: true, brideName: true },
  })
  return weddings.map((w) => ({ id: w.id, label: `${joinNames(w.groomName, w.brideName)} (/${w.slug})` }))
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
        features: { select: FEATURE_FIELDS },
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
      ...moneyOf(scope, w),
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
      features: { select: FEATURE_FIELDS },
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
    selfieFilter: w.selfieFilter,
    hasCustomer: Boolean(w.customerId),
    ...moneyOf(scope, w),
    featureCommissions: scope.customerId ? {} : Object.fromEntries(w.features.map((f) => [f.feature, featureShare(f.price, f.resellerPercent)])),
    price: w.price,
    paidAt: w.paidAt?.toISOString() ?? null,
    publishedAt: w.publishedAt?.toISOString() ?? null,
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
 * Tenant AA Printech: harga publik. Pelanggan reseller: harga jual resellernya (atau harga publik
 * bila belum ditentukan). Undangan reseller tanpa pelanggan: harga reseller dari admin.
 */
type PriceAudience = { role?: string }
async function priceRule(resellerId: string | undefined, who?: PriceAudience, templateId?: string) {
  type Prices = { id: string; price: number; resellerPrice: number }
  if (!resellerId || await isPlatformTenant(resellerId)) return (t: Prices) => t.price
  if (who?.role !== 'MEMBER') return (t: Prices) => t.resellerPrice
  const own = await getOwnPrices(resellerId, templateId)
  return (t: Prices) => sellPrice(t, own.get(t.id))
}

/** Template aktif beserta harga yang berlaku untuk pengguna ini. */
export async function getTemplateOptions(resellerId?: string, who?: PriceAudience) {
  const [templates, priceOf] = await Promise.all([
    prisma.template.findMany({
      where: { active: true },
      select: { id: true, name: true, category: true, price: true, resellerPrice: true, previewImage: true },
      orderBy: { name: 'asc' },
    }),
    priceRule(resellerId, who),
  ])
  // resellerPrice tidak ikut dikirim: pelanggan tidak boleh melihat harga modal resellernya
  return templates.map(({ resellerPrice, ...t }) => ({ ...t, price: priceOf({ ...t, resellerPrice }) }))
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
  const [template, priceOf] = await Promise.all([
    prisma.template.findFirst({ where: { id: templateId }, select: { id: true, price: true, resellerPrice: true } }),
    priceRule(resellerId, who, templateId),
  ])
  return template ? priceOf(template) : 0
}

/** Tagihan undangan pelanggan ke AA Printech dan bagian resellernya (0 bila bukan pelanggan reseller). */
export async function invoiceFor(resellerId: string, templateId: string, customerId: string | null): Promise<{ price: number; commission: number }> {
  const [price, cost] = await Promise.all([
    priceForTemplate(resellerId, templateId, { role: customerId ? 'MEMBER' : undefined }),
    priceForTemplate(resellerId, templateId),
  ])
  return { price, commission: Math.max(0, price - cost) }
}

/** Tenant AA Printech: tenant tertua milik Super Admin, tempat pendaftar publik bergabung. */
export async function getPlatformTenant(): Promise<{ id: string; slug: string } | null> {
  return prisma.reseller.findFirst({
    where: { deletedAt: null, owner: { role: 'SUPER_ADMIN' } },
    orderBy: { createdAt: 'asc' },
    select: { id: true, slug: true },
  })
}
