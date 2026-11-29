'use server'
/**
 * Server Actions — Domain tenant (subdomain bawaan + custom domain)
 */
import { promises as dns } from 'dns'
import { revalidatePath } from 'next/cache'
import { requireTenantManager } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'

interface ActionResult { success: boolean; error?: string }

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'
const HOSTNAME_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

function normalizeDomain(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '')
}

export async function saveCustomDomainAction(raw: string): Promise<ActionResult> {
  const ctx = await requireTenantManager()
  const domain = normalizeDomain(raw)

  if (!HOSTNAME_RE.test(domain)) {
    return { success: false, error: 'Format domain tidak valid. Contoh: undangan.namabisnis.com' }
  }
  if (domain === ROOT_DOMAIN || domain.endsWith(`.${ROOT_DOMAIN}`)) {
    return { success: false, error: `Domain ${ROOT_DOMAIN} sudah dipakai sebagai subdomain bawaan Anda. Masukkan domain milik Anda sendiri.` }
  }

  const taken = await (prisma as any).reseller.findFirst({
    where: { customDomain: domain, NOT: { id: ctx.resellerId } },
    select: { id: true },
  })
  if (taken) {
    return { success: false, error: 'Domain ini sudah dipakai akun lain.' }
  }

  await (prisma as any).reseller.update({
    where: { id: ctx.resellerId },
    data: { customDomain: domain },
  })

  revalidatePath('/dashboard/domain')
  return { success: true }
}

export async function removeCustomDomainAction(): Promise<ActionResult> {
  const ctx = await requireTenantManager()
  await (prisma as any).reseller.update({
    where: { id: ctx.resellerId },
    data: { customDomain: null },
  })
  revalidatePath('/dashboard/domain')
  return { success: true }
}

/**
 * Cek apakah DNS custom domain sudah mengarah ke server kita:
 * CNAME ke root domain, atau A record yang sama dengan root domain.
 */
export async function checkDomainDnsAction(): Promise<{ connected: boolean; detail: string }> {
  const ctx = await requireTenantManager()
  const tenant = await (prisma as any).reseller.findFirst({
    where: { id: ctx.resellerId },
    select: { customDomain: true },
  })
  const domain: string | null = tenant?.customDomain ?? null
  if (!domain) return { connected: false, detail: 'Belum ada custom domain.' }

  const cnames = await dns.resolveCname(domain).catch(() => [] as string[])
  if (cnames.some((c) => c.replace(/\.$/, '') === ROOT_DOMAIN)) {
    return { connected: true, detail: `CNAME mengarah ke ${ROOT_DOMAIN}.` }
  }

  const [domainIps, rootIps] = await Promise.all([
    dns.resolve4(domain).catch(() => [] as string[]),
    dns.resolve4(ROOT_DOMAIN).catch(() => [] as string[]),
  ])
  if (domainIps.length && domainIps.some((ip) => rootIps.includes(ip))) {
    return { connected: true, detail: `A record mengarah ke ${domainIps.join(', ')}.` }
  }

  if (!cnames.length && !domainIps.length) {
    return { connected: false, detail: 'Record DNS untuk domain ini belum ditemukan. Perubahan DNS bisa memerlukan waktu hingga 24 jam.' }
  }
  return {
    connected: false,
    detail: `Domain saat ini mengarah ke ${[...cnames, ...domainIps].join(', ')}, belum ke ${ROOT_DOMAIN}.`,
  }
}
