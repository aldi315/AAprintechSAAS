/** APPLICATION LAYER — Katalog undangan video */
import { cache } from 'react'
import { connection } from 'next/server'
import { prisma } from '@/lib/prisma'

export interface VideoDesignCard { slug: string; name: string; category: string; price: number; coverImage: string; duration: number }
export interface VideoDesignRow extends VideoDesignCard { id: string; description: string; videoUrl: string; width: number; height: number; active: boolean }

/** Semua desain untuk admin, termasuk yang disembunyikan */
export async function getAllVideoDesigns(): Promise<VideoDesignRow[]> {
  const rows = await prisma.videoDesign.findMany({ orderBy: { createdAt: 'desc' }, omit: { createdAt: true, updatedAt: true } })
  return rows.map((d) => ({ ...d, description: d.description ?? '' }))
}

export async function getPublicVideoDesigns(): Promise<VideoDesignCard[]> {
  return prisma.videoDesign.findMany({
    where: { active: true },
    orderBy: { createdAt: 'desc' },
    select: { slug: true, name: true, category: true, price: true, coverImage: true, duration: true },
  })
}

export const getPublicVideoDesign = cache((slug: string) => prisma.videoDesign.findFirst({ where: { slug, active: true } }))

/**
 * Menu dan kartu Undangan Video baru muncul setelah ada video yang tampil.
 * Dipakai menu di semua halaman publik, jadi gangguan di sini tidak boleh menutup halamannya.
 */
export const hasVideoDesigns = cache(async (): Promise<boolean> => {
  await connection()
  try {
    return (await prisma.videoDesign.findFirst({ where: { active: true }, select: { id: true } })) !== null
  } catch (err) {
    console.error('[undangan-video] katalog tidak terbaca:', err instanceof Error ? err.message : err)
    return false
  }
})
