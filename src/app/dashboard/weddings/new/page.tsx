import { requireReseller } from '@/lib/reseller-guard'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { getCustomersByTenant } from '@/application/queries/customer.queries'
import { featureTerms } from '@/lib/features'
import { featureShares } from '@/lib/features.shared'
import { CreateWeddingForm } from './CreateWeddingForm'

export default async function NewWeddingPage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams
  const ctx = await requireReseller()
  const [templates, customers, terms] = await Promise.all([
    // Reseller selalu membuat untuk pelanggannya, jadi yang ditagih harga jual
    getTemplateOptions(ctx.resellerId, { role: 'MEMBER' }),
    // Reseller membuatkan undangan untuk pelanggannya; pelanggan membuat untuk dirinya sendiri
    ctx.role === 'RESELLER' ? getCustomersByTenant(ctx.resellerId) : Promise.resolve(undefined),
    featureTerms(ctx.resellerId, ctx.role !== 'SUPER_ADMIN'),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Buat Undangan Baru</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ikuti langkahnya: isi data, pilih template dan fitur, atur desain, lalu bayar &amp; terbitkan.
        </p>
      </div>
      <CreateWeddingForm templates={templates} featurePrices={terms.prices} featureCommissions={ctx.role === 'RESELLER' ? featureShares(terms) : undefined} customers={customers} initialTemplateId={template} />
    </div>
  )
}
