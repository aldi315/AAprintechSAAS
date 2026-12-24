import { joinNames } from '@/lib/event-kinds'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { ArrowLeft, CheckCircle2, Plus, ShieldCheck } from 'lucide-react'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { MIDTRANS_PROVIDERS, snapClient } from '@/lib/midtrans'
import { invitationPath } from '@/lib/wedding-meta'
import { activeLabel, activeUntil } from '@/lib/active-period'
import { PaymentPanel } from './PaymentPanel'
import { TransferPanel, type LastTransfer } from './TransferPanel'
import { PublishPanel } from './PublishPanel'
import { restricted } from '@/lib/invitation-lock'
import { WizardSteps } from '../../_components/WizardSteps'
import { getOfferedBankAccounts, midtransModeFor } from '@/lib/payment-methods'
import { getQris } from '@/lib/qris'
import { TRANSFER_PROVIDER } from '@/lib/bank-transfer.shared'
import { FEATURES, billOf, commissionLabel, commissionOf, formatPrice, type ChosenFeature } from '@/lib/features.shared'

export const metadata = { title: 'Pembayaran Undangan | AA Printech' }

interface PageProps {
  params: Promise<{ id: string }>
}

const isFresh = (createdAt: Date) => Date.now() - createdAt.getTime() < 86_400_000
const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`

export default async function PaymentPage({ params }: PageProps) {
  const { id } = await params
  const ctx = await requireReseller()
  const session = await getServerSession(authOptions)

  const wedding = await (prisma as any).wedding.findFirst({
    where: { id, deletedAt: null, ...weddingScope(ctx) },
    select: {
      id: true, slug: true, status: true, brideName: true, groomName: true, price: true, paidAt: true, commission: true, publishedAt: true, extendedUntil: true,
      events: { select: { startTime: true, endTime: true } },
      features: { select: { feature: true, price: true, paidAt: true, resellerPercent: true } },
      template: { select: { name: true, previewImage: true, category: { select: { name: true } } } },
    },
  })
  if (!wedding) notFound()

  // Transaksi terakhir yang masih menunggu (agar status bisa dicek ulang)
  const lastPayment = await (prisma as any).payment.findFirst({
    where: { provider: { in: MIDTRANS_PROVIDERS }, externalId: { startsWith: `WED-${wedding.id}-` } },
    orderBy: { createdAt: 'desc' },
    select: { externalId: true, status: true, createdAt: true },
  })

  const [midtransMode, accounts, qris, lastTransferRow] = await Promise.all([
    midtransModeFor(ctx.role),
    getOfferedBankAccounts(),
    getQris(),
    (prisma as any).payment.findFirst({
      where: { provider: TRANSFER_PROVIDER, externalId: { startsWith: `TRF-${wedding.id}-` } },
      orderBy: { createdAt: 'desc' },
      select: { status: true, payload: true, createdAt: true },
    }),
  ])
  const lastTransfer: LastTransfer | null = lastTransferRow
    ? {
        status: lastTransferRow.status,
        method: lastTransferRow.payload?.method ?? 'bank',
        proofUrl: lastTransferRow.payload?.proofUrl ?? '',
        senderName: lastTransferRow.payload?.senderName ?? '',
        senderBank: lastTransferRow.payload?.senderBank ?? '',
        rejectReason: lastTransferRow.payload?.rejectReason,
        createdAt: new Date(lastTransferRow.createdAt).toISOString(),
      }
    : null

  const features = wedding.features as ChosenFeature[]
  const { due } = billOf(wedding)
  const commission = commissionOf(wedding)
  const total = wedding.price + features.reduce((sum, f) => sum + f.price, 0)
  const free = total <= 0
  const paid = !free && due <= 0
  // Terbit hanya menunggu undangannya lunas, bukan fitur tambahannya
  const canPublish = Boolean(wedding.paidAt) || wedding.price <= 0
  const addingOn = canPublish && due > 0
  const until = activeUntil(wedding)
  const online = midtransMode !== null
  const snap = snapClient(midtransMode ?? 'production')
  // Midtrans dimatikan saat pelanggan sedang membayar: tombol cek status tetap tampil sampai transaksinya kedaluwarsa (24 jam)
  const pendingOrderId = lastPayment?.status === 'PENDING' && (online || isFresh(lastPayment.createdAt)) ? lastPayment.externalId : null
  const transfer = accounts.length > 0 || qris.active
  // Panel Midtrans tetap dipakai untuk status lunas/gratis, dan sebagai pemberitahuan bila belum ada metode bayar
  const showOnline = paid || free || online || Boolean(pendingOrderId) || !transfer
  const showTransfer = transfer && !paid && !free
  // Dua cara bayar: di layar lebar masing-masing mendapat kolom sendiri di samping ringkasan
  const twoMethods = showOnline && showTransfer

  return (
    <div className="space-y-6">
      <WizardSteps current={5} weddingId={wedding.id} />
      <div>
        <Link href={`/dashboard/weddings/${wedding.id}/editor`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Kembali ke desain
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Bayar & Terbitkan</h1>
        <p className="text-sm text-muted-foreground mt-1">{addingOn ? 'Bayar fitur tambahan untuk undangan' : 'Bayar sekali untuk menerbitkan undangan'} {joinNames(wedding.groomName, wedding.brideName)}.</p>
      </div>

      <div className={`grid items-start gap-6 lg:grid-cols-2 ${twoMethods ? 'xl:grid-cols-3' : ''}`}>
        {/* Ringkasan pesanan */}
        <section className="rounded-xl border bg-card p-5 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Ringkasan Pesanan</h2>
          <div className="flex gap-4">
            <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-muted">
              {wedding.template?.previewImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={wedding.template.previewImage} alt={wedding.template.name} className="absolute inset-0 h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="font-semibold text-foreground">{joinNames(wedding.groomName, wedding.brideName)}</p>
              <p className="text-sm text-muted-foreground">Template {wedding.template?.name ?? '-'}{wedding.template?.category?.name ? ` · ${wedding.template.category.name}` : ''}</p>
              <Link href={invitationPath(wedding.slug)} target="_blank" className="font-mono text-xs text-muted-foreground hover:underline">
                {invitationPath(wedding.slug)}
              </Link>
            </div>
          </div>

          <dl className="space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Undangan digital{wedding.paidAt && due > 0 && ', sudah lunas'}</dt><dd className="shrink-0 text-foreground">{rupiah(wedding.price)}</dd></div>
            {FEATURES.flatMap((f) => features.filter((c) => c.feature === f.key).map((c) => (
              <div key={f.key} className="flex justify-between gap-3"><dt className="text-muted-foreground">{f.name}{c.paidAt && due > 0 && ', sudah aktif'}</dt><dd className="shrink-0 text-foreground">{formatPrice(c.price)}</dd></div>
            )))}
            <div className="flex justify-between gap-3 border-t pt-3 text-base font-semibold"><dt className="text-foreground">{due > 0 && due < total ? 'Yang perlu dibayar' : 'Total'}</dt><dd className="shrink-0 text-foreground">{rupiah(due > 0 ? due : total)}</dd></div>
          </dl>
          {features.length < FEATURES.length && (
            <Link href={`/dashboard/weddings/${wedding.id}/fitur`} className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted">
              <Plus className="size-4" /> Tambah {FEATURES.filter((f) => !features.some((c) => c.feature === f.key)).map((f) => f.name).join(' atau ')}
            </Link>
          )}

          {ctx.role !== 'MEMBER' && commission.total > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">{commissionLabel(commission)}</span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-foreground">{rupiah(commission.total)}</span>
            </div>
          )}

          <ul className="space-y-1.5 border-t pt-4 text-sm text-muted-foreground">
            {[wedding.price <= 0 ? 'Undangan aktif & bisa dibagikan ke tamu' : 'Aktif minimal 6 bulan sejak dipublikasikan', 'Tamu, RSVP & ucapan tanpa batas', 'Isi undangan tetap bisa diedit'].map((f) => (
              <li key={f} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" />{f}</li>
            ))}
          </ul>
          {!paid && !free && (
            <p className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">
              Periksa ejaan nama dan hasil undangan sebelum membayar. Satu pembayaran untuk satu undangan: setelah lunas, nama hanya
              bisa diganti lewat admin, dan pembayaran tidak dapat dikembalikan
              kecuali sesuai{' '}
              <Link href="/syarat-ketentuan" target="_blank" className="font-medium text-foreground underline underline-offset-4">Syarat dan ketentuan</Link>.
            </p>
          )}
        </section>

        {/* Pembayaran */}
        <div className={`flex min-w-0 flex-col gap-6 ${twoMethods ? 'xl:contents' : ''}`}>
          {/* Layar lebar: terbitkan di bawah kartu bayar online; selain itu paling akhir, setelah semua cara bayar */}
          <div className={`contents ${twoMethods ? 'xl:block xl:min-w-0 xl:space-y-6' : ''}`}>
          {showOnline && (
            <section className="rounded-xl border bg-card p-5 space-y-4 h-fit">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {online && !paid && !free ? 'Bayar Online' : 'Pembayaran'}
              </h2>
              <PaymentPanel
                weddingId={wedding.id}
                amount={paid ? total : due}
                paid={paid}
                free={free}
                paidAt={wedding.paidAt ? new Date(wedding.paidAt).toISOString() : null}
                payer={{ name: session?.user?.name ?? '', email: session?.user?.email ?? '' }}
                enabled={online}
                snapUrl={snap.url}
                clientKey={snap.clientKey}
                pendingOrderId={pendingOrderId}
                otherMethods={transfer}
              />
              {midtransMode === 'sandbox' && !paid && !free && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-300">
                  Mode uji coba (sandbox): tidak ada uang sungguhan yang terpotong, tetapi undangan ini tetap menjadi lunas. Hanya Super Admin yang melihat ini.
                </p>
              )}
              {online && !paid && !free && (
                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
                  Pembayaran diproses aman oleh Midtrans: QRIS, GoPay, ShopeePay, transfer Virtual Account (BCA, BNI, BRI, Mandiri, Permata), kartu kredit, dan minimarket.
                </p>
              )}
            </section>
          )}

          <section className="rounded-xl border bg-card order-last p-5 space-y-4 h-fit">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Terbitkan</h2>
            <PublishPanel weddingId={wedding.id} status={wedding.status} canPublish={canPublish} path={invitationPath(wedding.slug)} locked={restricted(ctx.role)} paid={Boolean(wedding.paidAt) && wedding.price > 0} publishedBefore={Boolean(wedding.publishedAt)} activeText={until && activeLabel(until)} />
          </section>
          </div>

          {showTransfer && (
            <section className="rounded-xl border bg-card p-5 space-y-4 h-fit">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{!qris.active ? 'Transfer Bank' : accounts.length ? 'QRIS / Transfer Bank' : 'QRIS'}</h2>
              <TransferPanel
                weddingId={wedding.id}
                amount={due}
                accounts={accounts}
                qrisUrl={qris.active ? qris.url : null}
                payerName={session?.user?.name ?? ''}
                last={lastTransfer}
              />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
