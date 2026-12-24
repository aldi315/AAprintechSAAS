/** APPLICATION LAYER — Katalog undangan cetak */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { comparePrint, parsePages, type Fold, type PrintPage } from '@/lib/print-design'

export interface PrintDesignCard { slug: string; name: string; series: string; coverImage: string }
export interface PrintDesignRow extends PrintDesignCard { id: string; description: string; pages: PrintPage[]; fold: Fold; active: boolean }

/** Semua desain untuk admin, termasuk yang nonaktif */
export async function getAllPrintDesigns(): Promise<PrintDesignRow[]> {
  const rows = await prisma.printDesign.findMany()
  return rows
    .map((d) => ({
      id: d.id, slug: d.slug, name: d.name, series: d.series, description: d.description ?? '', coverImage: d.coverImage,
      pages: parsePages(d.pages), fold: (d.fold === 'top' ? 'top' : 'side') as Fold, active: d.active,
    }))
    .sort(comparePrint)
}

export async function getPublicPrintDesigns(): Promise<PrintDesignCard[]> {
  const rows = await prisma.printDesign.findMany({
    where: { active: true },
    select: { slug: true, name: true, series: true, coverImage: true },
  })
  return rows.sort(comparePrint)
}

export const getPublicPrintDesign = cache(async (slug: string) => {
  const d = await prisma.printDesign.findFirst({ where: { slug, active: true } })
  if (!d) return null
  return {
    slug: d.slug, name: d.name, series: d.series, description: d.description, coverImage: d.coverImage,
    pages: parsePages(d.pages), fold: (d.fold === 'top' ? 'top' : 'side') as Fold,
  }
})
