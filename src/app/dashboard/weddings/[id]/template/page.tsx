import { eventKindOf, joinNames } from '@/lib/event-kinds'
import { namesLocked, restricted } from '@/lib/invitation-lock'
import { notFound } from 'next/navigation'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById, getTemplateOptions } from '@/application/queries/wedding.queries'
import { WizardSteps } from '../../_components/WizardSteps'
import { TemplateSwitcher } from './TemplateSwitcher'

export const metadata = { title: 'Template Undangan | AA Printech' }

export default async function WeddingTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ctx = await requireReseller()
  const wedding = await getWeddingById(weddingScope(ctx), id)
  if (!wedding) notFound()
  // Undangan pelanggan ditagih harga jual, siapa pun yang mengganti templatenya
  const options = await getTemplateOptions(ctx.resellerId, wedding.hasCustomer ? { role: 'MEMBER' } : ctx)
  // Sudah dibayar atau terbit: hanya template untuk jenis acara yang sama
  const kind = eventKindOf(wedding.template.name)
  const sameKind = restricted(ctx.role) && namesLocked(wedding)
  const templates = sameKind ? options.filter((t) => eventKindOf(t.name).key === kind.key) : options

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Template Undangan</h1>
        <p className="text-sm text-muted-foreground mt-1">{joinNames(wedding.groomName, wedding.brideName)}{sameKind && `. Undangan ini sudah dibayar atau terbit, jadi pilihannya hanya template ${kind.label}.`}</p>
      </div>
      <WizardSteps current={2} weddingId={wedding.id} />
      <TemplateSwitcher
        weddingId={wedding.id}
        currentTemplateId={wedding.templateId}
        templates={templates}
        paidPrice={wedding.paidAt ? wedding.price : null}
      />
    </div>
  )
}
