import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { templateSlug } from '@/lib/template-slug'
import { WidgetData } from '../../admin/templates/[id]/design/_widgets'
import { ClientPreview } from './ClientPreview'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

/** Cari template dari slug nama (mis. premium-01); ID lama tetap dikenali agar tautan lama tidak putus. */
const findTemplate = cache(async (slug: string) => {
  const key = slug.toLowerCase()
  const all = await prisma.template.findMany({ select: { id: true, name: true } })
  const bySlug = all.find((t) => templateSlug(t.name) === key)
  if (bySlug) return { ...bySlug, matchedById: false }
  const byId = all.find((t) => t.id === slug)
  return byId ? { ...byId, matchedById: true } : null
})

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const found = await findTemplate((await params).slug)
  if (!found) return { title: 'Template tidak ditemukan' }
  return { title: found.name }
}

export default async function TemplatePreviewPage({ params }: Params) {
  const { slug } = await params
  const found = await findTemplate(slug)
  if (!found) notFound()

  // Tautan lama /preview/<id> atau slug berhuruf besar → alamat baru /preview/<nama-template>
  const canonical = templateSlug(found.name)
  if (found.matchedById || slug !== canonical) permanentRedirect(`/preview/${canonical}`)

  const template = await prisma.template.findFirst({ where: { id: found.id }, select: { themeConfig: true } })
  if (!template) notFound()

  // Parse sections from themeConfig
  let sections: WidgetData[] = []
  if (template.themeConfig && typeof template.themeConfig === 'object') {
    const config = template.themeConfig as { sections?: WidgetData[] }
    if (Array.isArray(config.sections)) {
      sections = config.sections
    }
  }

  return <ClientPreview sections={sections} />
}
