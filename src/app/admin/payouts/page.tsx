import { Banknote, Clock, Wallet } from 'lucide-react'
import { getBalances } from '@/lib/commission'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'
import { PayoutBadge } from '@/presentation/backoffice/PayoutBadge'
import { EmptyRow, PageHeader, Panel, StatTile } from '@/presentation/backoffice/ui'
import { PayoutActions } from './_components/PayoutActions'

export const metadata = { title: 'Pencairan Reseller | AA Printech' }

const SHOWN = 100
const rupiah = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(n).toLocaleString('id-ID')}`
const day = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })

export default async function AdminPayoutsPage() {
  await requireSuperAdmin()
  const reseller = { select: { businessName: true } }
  const [waiting, done, tenants] = await Promise.all([
    prisma.resellerPayout.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'asc' }, include: { reseller } }),
    prisma.resellerPayout.findMany({ where: { status: { not: 'PENDING' } }, orderBy: { processedAt: 'desc' }, take: SHOWN, include: { reseller } }),
    // deletedAt: undefined → saldo reseller yang ditandai terhapus tetap terlihat
    prisma.reseller.findMany({ where: { deletedAt: undefined, commissions: { some: {} } }, select: { id: true, businessName: true } }),
  ])
  const balances = await getBalances(tenants.map((t) => t.id))
  const rows = tenants.map((t) => ({ ...t, ...balances.get(t.id)! })).sort((a, b) => b.available - a.available)
  const sum = (key: 'available' | 'pending' | 'paidOut') => rows.reduce((n, r) => n + r[key], 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Pencairan Reseller" description="Komisi reseller dari pembayaran pelanggannya. Transfer lewat bank Anda, lalu tandai di sini." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Menunggu ditransfer" value={rupiah(sum('pending'))} icon={Clock} tone="orange" />
        <StatTile label="Belum diajukan" value={rupiah(sum('available'))} icon={Wallet} tone="green" />
        <StatTile label="Sudah dicairkan" value={rupiah(sum('paidOut'))} icon={Banknote} tone="blue" />
      </div>

      <Panel title={`Menunggu ditransfer (${waiting.length})`}>
        {waiting.length === 0 ? <EmptyRow>Tidak ada pencairan yang menunggu.</EmptyRow> : (
          <ul className="divide-y border-t">
            {waiting.map((p) => (
              <li key={p.id} className="flex flex-col gap-3 px-5 py-4 text-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="grid min-w-0 gap-x-8 gap-y-1 sm:grid-cols-2 lg:flex-1">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold tabular-nums">{rupiah(p.amount)}</p>
                    <p className="break-words text-muted-foreground">{p.reseller.businessName}</p>
                    <p className="text-xs text-muted-foreground">Diajukan {day(p.createdAt)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium">{p.bank} <span className="font-mono">{p.accountNumber}</span></p>
                    <p className="text-muted-foreground">a.n. {p.accountHolder}</p>
                  </div>
                </div>
                <PayoutActions id={p.id} amount={rupiah(p.amount)} reseller={p.reseller.businessName} account={`${p.bank} ${p.accountNumber} a.n. ${p.accountHolder}`} number={p.accountNumber} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Saldo per reseller">
          {rows.length === 0 ? <EmptyRow>Belum ada komisi reseller.</EmptyRow> : (
            <ul className="divide-y border-t">
              {rows.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.businessName}</p>
                    <p className="text-xs text-muted-foreground">Total komisi {rupiah(r.earned)} · dicairkan {rupiah(r.paidOut)}</p>
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">{rupiah(r.available)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Riwayat" description={done.length === SHOWN ? `${SHOWN} pencairan terbaru` : undefined}>
          {done.length === 0 ? <EmptyRow>Belum ada pencairan yang selesai.</EmptyRow> : (
            <ul className="divide-y border-t">
              {done.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.reseller.businessName} · <span className="tabular-nums">{rupiah(p.amount)}</span></p>
                    <p className="text-xs text-muted-foreground">{day(p.processedAt ?? p.createdAt)} · {p.bank} {p.accountNumber}</p>
                    {p.note && <p className="mt-1 break-words text-xs">{p.note}</p>}
                  </div>
                  <PayoutBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}
