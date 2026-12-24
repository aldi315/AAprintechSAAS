import { requireReseller } from '@/lib/reseller-guard'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { getCustomersByTenant } from '@/application/queries/customer.queries'
import { getFeaturePrices } from '@/lib/features'
import { CreateWeddingForm } from './CreateWeddingForm'

export default async function NewWeddingPage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams
  const ctx = await requireReseller()
  const [templates, customers, featurePrices] = await Promise.all([
    // Reseller selalu membuat untuk pelanggannya, jadi yang ditagih harga jual
    getTemplateOptions(ctx.resellerId, { role: 'MEMBER' }),
    // Reseller membuatkan undangan untuk pelanggannya; pelanggan membuat untuk dirinya sendiri
    ctx.role === 'RESELLER' ? getCustomersByTenant(ctx.resellerId) : Promise.resolve(undefined),
    getFeaturePrices(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Buat Undangan Baru</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ikuti langkahnya: isi data, pilih template dan fitur, atur desain, lalu bayar &amp; terbitkan.
        </p>
      </div>
      <CreateWeddingForm templates={templates} featurePrices={featurePrices} customers={customers} initialTemplateId={template} />
    </div>
  )
}
