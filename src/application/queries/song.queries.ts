/**
 * Daftar lagu yang disediakan AA Printech untuk dipilih pelanggan & reseller:
 * unggahan admin (menu Media dan halaman desain) serta lagu bawaan template aktif.
 */
import { prisma } from '@/lib/prisma'
import { listFiles } from '@/infrastructure/storage/files'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { isAdminSongFile, mediaTitle } from '@/lib/media-name'
import { isAudioUrl } from '@/lib/media-accept'

export interface Song { url: string; title: string }

export async function getProvidedSongs(resellerId: string): Promise<Song[]> {
  const platformId = await authRepository.findPlatformTenantId()
  const [files, media, themes] = await Promise.all([
    // Storage bermasalah tidak boleh menutup lagu lain
    listFiles().catch((err) => { console.error('[getProvidedSongs]', err); return [] }),
    prisma.media.findMany({
      // Tanpa undangan & pelanggan = diunggah admin lewat menu Media
      where: {
        resellerId: { in: [resellerId, platformId].filter((id): id is string => Boolean(id)) },
        weddingId: null,
        customerId: null,
        fileType: { startsWith: 'audio/' },
      },
      orderBy: { createdAt: 'desc' },
      select: { fileUrl: true },
      take: 200,
    }),
    prisma.$queryRaw<{ url: string }[]>`
      select distinct s->'props'->>'musicUrl' as url
      from "Template" t,
        jsonb_array_elements(case when jsonb_typeof(t."themeConfig"->'sections') = 'array' then t."themeConfig"->'sections' else '[]'::jsonb end) s
      where t.active and coalesce(s->'props'->>'musicUrl', '') <> ''`,
  ])

  const uploaded = files
    .filter((f) => isAudioUrl(f.name) && isAdminSongFile(f.name))
    .sort((a, b) => b.modified.getTime() - a.modified.getTime())
    .map((f) => f.url)
  const bundled = themes.map((t) => t.url).sort((a, b) => mediaTitle(a).localeCompare(mediaTitle(b)))

  return [...new Set([...media.map((m) => m.fileUrl), ...uploaded, ...bundled])].map((url) => ({ url, title: mediaTitle(url) }))
}
