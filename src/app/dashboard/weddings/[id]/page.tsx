import { joinNames } from '@/lib/event-kinds'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CreditCard } from 'lucide-react'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById, getTemplateOptions } from '@/application/queries/wedding.queries'
import { EditWeddingForm } from './EditWeddingForm'
import { PaymentBadge } from '@/presentation/backoffice/ui'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditWeddingPage({ params }: PageProps) {
  const { id } = await params
  const ctx = await requireReseller()
  const [wedding, templates] = await Promise.all([
    getWeddingById(weddingScope(ctx), id),
    getTemplateOptions(ctx.resellerId),
  ])

  if (!wedding) notFound()

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Undangan</h1>
        <p className="text-sm text-muted-foreground mt-1">{joinNames(wedding.groomName, wedding.brideName)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PaymentBadge price={wedding.price} paidAt={wedding.paidAt} />
          {wedding.price > 0 && !wedding.paidAt && (
            <>
              <Link
                href={`/dashboard/weddings/${wedding.id}/bayar`}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                <CreditCard className="w-3.5 h-3.5" /> Bayar sekarang
              </Link>
              <span className="text-xs text-muted-foreground">Undangan bisa diterbitkan setelah lunas.</span>
            </>
          )}
        </div>
      </div>
      <EditWeddingForm wedding={wedding} templates={templates} />
    </div>
  )
}
