import { eventKindOf, joinNames } from '@/lib/event-kinds'
import { notFound } from 'next/navigation'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { SchemaEditor } from './SchemaEditor'
import { WizardSteps } from '../../_components/WizardSteps'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ baru?: string }>
}

export default async function EditorPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { baru } = await searchParams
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
  // Lagu yang dulu diisi di Data Undangan menang atas lagu template, jadi itu yang ditampilkan di editor
  const initialSchema = wedding.musicUrl
    ? { ...schema, sections: schema.sections.map((s: any) => ('musicUrl' in (s.props ?? {}) ? { ...s, props: { ...s.props, musicUrl: wedding.musicUrl } } : s)) }
    : schema

  return (
    <div className="space-y-4">
      <WizardSteps current={3} weddingId={wedding.id} />
      {baru && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          Undangan berhasil dibuat. Sesuaikan isi, foto, warna, dan huruf di bawah, lalu simpan dan lanjut ke pembayaran.
        </p>
      )}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Desain Undangan</h1>
        <p className="text-sm text-slate-500 mt-1">
          {joinNames(wedding.groomName, wedding.brideName)} — Template: {template?.name ?? '-'}
        </p>
      </div>
      <SchemaEditor
        weddingId={wedding.id}
        weddingSlug={wedding.slug}
        initialSchema={initialSchema}
        nextHref={`/dashboard/weddings/${wedding.id}/bayar`}
        events={{ timezone: wedding.timezone, kind: eventKindOf(template?.name).key, initialEvents: wedding.events }}
      />
    </div>
  )
}
