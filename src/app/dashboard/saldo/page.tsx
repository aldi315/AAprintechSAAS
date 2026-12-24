import { redirect } from 'next/navigation'
import { Banknote, Clock, Wallet } from 'lucide-react'
import { getBalance, MIN_PAYOUT } from '@/lib/commission'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'
import { resellerPaymentOf } from '@/lib/reseller-payment'
import { PayoutBadge } from '@/presentation/backoffice/PayoutBadge'
import { EmptyRow, PageHeader, Panel, StatTile } from '@/presentation/backoffice/ui'
import { PayoutForm } from './PayoutForm'

export const metadata = { title: 'Saldo Komisi | AA Printech' }

const SHOWN = 100
const rupiah = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`
const day = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })

export default async function BalancePage() {
  const ctx = await requireTenantManager()
  if (ctx.role !== 'RESELLER') redirect('/admin/payouts')
  const where = { resellerId: ctx.resellerId }
  const [balance, tenant, commissions, payouts] = await Promise.all([
    getBalance(ctx.resellerId),
    prisma.reseller.findFirst({ where: { id: ctx.resellerId }, select: { settings: true } }),
    prisma.resellerCommission.findMany({ where, orderBy: { createdAt: 'desc' }, take: SHOWN }),
    prisma.resellerPayout.findMany({ where, orderBy: { createdAt: 'desc' }, take: SHOWN }),
  ])

  return (
    <div className="space-y-6">
      <PageHeader title="Saldo Komisi" description="Pelanggan membayar ke AA Printech. Selisih harga jual Anda dengan harga reseller, ditambah bagian Anda dari fitur tambahan, masuk ke saldo ini setelah lunas." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Bisa dicairkan" value={rupiah(balance.available)} icon={Wallet} tone="green" />
        <StatTile label="Sedang diproses" value={rupiah(balance.pending)} icon={Clock} tone="orange" />
        <StatTile label="Sudah dicairkan" value={rupiah(balance.paidOut)} icon={Banknote} tone="blue" />
      </div>
      {balance.available < 0 && (
        <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">Saldo minus karena ada pembayaran pelanggan yang dibatalkan setelah komisinya dicairkan. Komisi berikutnya menutup kekurangan ini.</p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Cairkan saldo" description="AA Printech mentransfer ke rekening Anda setelah pengajuan diperiksa.">
          <div className="px-5 pb-5">
            <PayoutForm available={balance.available} minimum={MIN_PAYOUT} pending={balance.pending > 0} accounts={resellerPaymentOf(tenant?.settings).accounts} />
          </div>
        </Panel>
        <Panel title="Riwayat pencairan">
          {payouts.length === 0 ? <EmptyRow>Belum ada pencairan.</EmptyRow> : (
            <ul className="divide-y border-t">
              {payouts.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold tabular-nums">{rupiah(p.amount)}</p>
                    <p className="text-xs text-muted-foreground">{day(p.createdAt)} · {p.bank} {p.accountNumber}</p>
                    {p.note && <p className="mt-1 break-words text-xs">{p.status === 'REJECTED' ? 'Alasan' : 'Catatan'}: {p.note}</p>}
                  </div>
                  <PayoutBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="Riwayat komisi" description={commissions.length === SHOWN ? `${SHOWN} komisi terbaru` : undefined}>
        {commissions.length === 0 ? <EmptyRow>Belum ada komisi. Komisi tercatat saat undangan pelanggan Anda lunas.</EmptyRow> : (
          <ul className="divide-y border-t">
            {commissions.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{day(c.createdAt)}{c.voidedAt ? ' · Pembayaran dibatalkan' : ''}</p>
                </div>
                <p className={`shrink-0 font-semibold tabular-nums ${c.voidedAt ? 'text-muted-foreground line-through' : 'text-emerald-700 dark:text-emerald-400'}`}>+{rupiah(c.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
