'use server'
/**
 * Server Actions — isi jendela "Pilih foto / lagu" di editor undangan.
 * File sendiri mengikuti weddingScope: pelanggan hanya melihat file miliknya.
 */
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getProvidedSongs, type Song } from '@/application/queries/song.queries'
import { mediaTitle } from '@/lib/media-name'

const PER_PAGE = 24

export interface OwnMedia { id: string; url: string; title: string }

export async function listOwnMediaAction(kind: 'image' | 'audio', page = 1): Promise<{ items: OwnMedia[]; hasMore: boolean }> {
  const ctx = await requireReseller()
  const rows = await prisma.media.findMany({
    where: { ...weddingScope(ctx), fileType: { startsWith: kind === 'audio' ? 'audio/' : 'image/' } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip: (Math.max(1, Math.trunc(Number(page)) || 1) - 1) * PER_PAGE,
    take: PER_PAGE + 1,
    select: { id: true, fileUrl: true },
  })
  return {
    items: rows.slice(0, PER_PAGE).map((m) => ({ id: m.id, url: m.fileUrl, title: mediaTitle(m.fileUrl) })),
    hasMore: rows.length > PER_PAGE,
  }
}

export async function listProvidedSongsAction(): Promise<Song[]> {
  const ctx = await requireReseller()
  return getProvidedSongs(ctx.resellerId)
}
