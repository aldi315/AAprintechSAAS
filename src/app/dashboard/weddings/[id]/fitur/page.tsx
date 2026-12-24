import { notFound } from 'next/navigation'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingById } from '@/application/queries/wedding.queries'
import { featureTerms } from '@/lib/features'
import { joinNames } from '@/lib/event-kinds'
import { FEATURE_KEYS, featureShares, hasFeature } from '@/lib/features.shared'
import { WizardSteps } from '../../_components/WizardSteps'
import { FeatureSwitcher } from './FeatureSwitcher'

export const metadata = { title: 'Fitur Undangan | AA Printech' }

export default async function WeddingFeaturesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ctx = await requireReseller()
  const wedding = await getWeddingById(weddingScope(ctx), id)
  if (!wedding) notFound()
  const terms = await featureTerms(ctx.resellerId, wedding.hasCustomer)

  const chosen = FEATURE_KEYS.filter((key) => wedding.features.some((f) => f.feature === key))
  // Yang sudah dipilih memakai harga saat dipilih
  const prices = { ...terms.prices }
  for (const key of chosen) prices[key] = wedding.features.find((f) => f.feature === key)!.price

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fitur Undangan</h1>
        <p className="mt-1 text-sm text-muted-foreground">{joinNames(wedding.groomName, wedding.brideName)}</p>
      </div>
      <WizardSteps current={3} weddingId={wedding.id} />
      <FeatureSwitcher
        weddingId={wedding.id}
        prices={prices}
        commissions={ctx.role === 'RESELLER' ? { ...featureShares(terms), ...wedding.featureCommissions } : undefined}
        saved={chosen}
        active={FEATURE_KEYS.filter((key) => hasFeature(wedding.features, key))}
        template={{ name: wedding.template.name, price: wedding.price, paid: Boolean(wedding.paidAt) }}
      />
    </div>
  )
}
