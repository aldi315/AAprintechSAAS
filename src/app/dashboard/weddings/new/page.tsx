import { requireReseller } from '@/lib/reseller-guard'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { getCustomersByTenant } from '@/application/queries/customer.queries'
import { CreateWeddingForm } from './CreateWeddingForm'

export default async function NewWeddingPage() {
  const ctx = await requireReseller()
  const [templates, customers] = await Promise.all([
    getTemplateOptions(ctx.resellerId),
    // Reseller membuatkan undangan untuk pelanggannya; pelanggan membuat untuk dirinya sendiri
    ctx.role === 'RESELLER' ? getCustomersByTenant(ctx.resellerId) : Promise.resolve(undefined),
  ])

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Buat Undangan Baru</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Membuat dan mengedit undangan gratis. Pembayaran sesuai harga template dilakukan saat undangan akan diterbitkan.
        </p>
      </div>
      <CreateWeddingForm templates={templates} customers={customers} />
    </div>
  )
}
