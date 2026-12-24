import { joinNames } from '@/lib/event-kinds'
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
  const templates = await getTemplateOptions(ctx.resellerId, wedding.hasCustomer ? { role: 'MEMBER' } : ctx)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Template Undangan</h1>
        <p className="text-sm text-muted-foreground mt-1">{joinNames(wedding.groomName, wedding.brideName)}</p>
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
