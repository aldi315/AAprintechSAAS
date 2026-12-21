import { joinNames } from '@/lib/event-kinds'
import { notFound } from 'next/navigation'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { SchemaEditor } from './SchemaEditor'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditorPage({ params }: PageProps) {
  const { id } = await params
  const ctx = await requireReseller()
  const wedding = await getWeddingById(weddingScope(ctx), id)
  if (!wedding) notFound()

  // Desain milik undangan ini (bila sudah pernah diedit), selain itu titik awal dari template
  const [template, own] = await Promise.all([
    (prisma as any).template.findFirst({
      where: { id: wedding.templateId },
      select: { id: true, name: true, themeConfig: true },
    }),
    (prisma as any).wedding.findFirst({ where: { id: wedding.id }, select: { customConfig: true } }),
  ])

  const custom = own?.customConfig as any
  const schema = (custom && Array.isArray(custom.sections) && custom.sections.length ? custom : null)
    ?? (template?.themeConfig as any)
    ?? { version: 1, theme: {}, sections: [] }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Editor Undangan</h1>
        <p className="text-sm text-slate-500 mt-1">
          {joinNames(wedding.groomName, wedding.brideName)} — Template: {template?.name ?? '-'}
        </p>
      </div>
      <SchemaEditor
        weddingId={wedding.id}
        weddingSlug={wedding.slug}
        initialSchema={schema}
      />
    </div>
  )
}
