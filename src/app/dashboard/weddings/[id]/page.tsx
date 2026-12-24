import { joinNames } from '@/lib/event-kinds'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CreditCard } from 'lucide-react'
import { WizardSteps } from '../_components/WizardSteps'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById } from '@/application/queries/wedding.queries'
import { EditWeddingForm } from './EditWeddingForm'
import { PaymentBadge } from '@/presentation/backoffice/ui'
import { SelfieFilterCard } from './SelfieFilterCard'
import { invitationFrameText } from '@/lib/invitation-frame'
import { findFilter } from '@/lib/story-filters'
import { FEATURES, billOf, formatPrice, hasFeature } from '@/lib/features.shared'
import { featureTerms } from '@/lib/features'
import { namesLocked, restricted, slugLocked } from '@/lib/invitation-lock'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditWeddingPage({ params }: PageProps) {
  const { id } = await params
  const ctx = await requireReseller()
  const wedding = await getWeddingById(weddingScope(ctx), id)
  if (!wedding) notFound()
  const { prices } = await featureTerms(ctx.resellerId, wedding.hasCustomer)
  const locked = restricted(ctx.role)
  const chosen = wedding.features.map((f) => f.feature)

  return (
    <div className="space-y-6">
      <WizardSteps current={1} weddingId={wedding.id} />
      <div className="grid items-start gap-6 xl:grid-cols-2">
      <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Data Undangan</h1>
        <p className="text-sm text-muted-foreground mt-1">{joinNames(wedding.groomName, wedding.brideName)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PaymentBadge price={wedding.price} paidAt={wedding.paidAt} features={wedding.features} />
          {billOf(wedding).due > 0 && (
            <>
              <Link
                href={ctx.isSuperAdmin ? `/admin/invitations?q=${encodeURIComponent(wedding.slug)}` : `/dashboard/weddings/${wedding.id}/bayar`}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                <CreditCard className="w-3.5 h-3.5" /> {ctx.isSuperAdmin ? 'Konfirmasi pembayaran' : 'Bayar sekarang'}
              </Link>
              <span className="text-xs text-muted-foreground">{wedding.price > 0 && !wedding.paidAt ? 'Undangan bisa diterbitkan setelah lunas.' : 'Fitur tambahan aktif setelah dibayar.'}</span>
            </>
          )}
        </div>
      </div>
      <EditWeddingForm wedding={wedding} namesLocked={locked && namesLocked(wedding)} slugLocked={locked && slugLocked(wedding)} />

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Tanggal, jam, dan tempat acara diisi di langkah <strong className="text-slate-800">Desain</strong>, pada bagian <strong className="text-slate-800">Acara</strong>.
      </p>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-5">
        <Link href={`/dashboard/weddings/${wedding.id}/template`} className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Ganti template
        </Link>
        <Link href={`/dashboard/weddings/${wedding.id}/fitur`} className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Pilih fitur{chosen.length > 0 && ` (${FEATURES.filter((f) => chosen.includes(f.key)).map((f) => f.name).join(', ')})`}
        </Link>
        <Link
          href={`/dashboard/weddings/${wedding.id}/editor`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Lanjut: Desain <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      </div>
      <SelfieFilterCard weddingId={wedding.id} saved={findFilter(wedding.selfieFilter ?? '')?.slug ?? null} text={invitationFrameText(wedding)} state={hasFeature(wedding.features, 'selfie') ? 'active' : chosen.includes('selfie') ? 'unpaid' : 'none'} price={formatPrice(prices.selfie)} />
      </div>
    </div>
  )
}
