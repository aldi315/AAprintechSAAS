/**
 * Midtrans (Snap) — pembayaran undangan.
 *
 * ENV (awalan SANDBOX_ untuk kunci uji coba, tanpa awalan untuk production):
 *   [SANDBOX_]MIDTRANS_SERVER_KEY             server key (rahasia, hanya di server)
 *   [SANDBOX_]MIDTRANS_SIGNATURE_KEY          Signature Secret Key (rahasia), untuk memeriksa notifikasi;
 *                                             bila kosong dipakai server key
 *   [SANDBOX_]NEXT_PUBLIC_MIDTRANS_CLIENT_KEY client key (dipakai snap.js di browser)
 * Mode yang dipakai untuk transaksi baru dipilih Super Admin (lihat payment-methods.ts). Tiap transaksi
 * menyimpan modenya di Payment.provider, jadi tetap diproses dengan kunci yang benar setelah mode dipindah.
 *
 * Alur: server membuat transaksi Snap → browser membuka popup snap.pay(token)
 * → Midtrans memanggil webhook /api/payments/midtrans → undangan ditandai lunas.
 * Status juga bisa dicek langsung (checkStatus) bila webhook belum sampai.
 */
import { createHash } from 'crypto'
import { settleCommission } from '@/lib/commission'
import { settleBill, unsettleBill } from '@/lib/features'
import type { BillItems } from '@/lib/features.shared'
import { prisma } from '@/lib/prisma'
import { joinNames } from '@/lib/event-kinds'
import { notifyAdmin, rupiah } from '@/lib/telegram'
import { recordActivity } from '@/lib/activity-record'

export type MidtransMode = 'production' | 'sandbox'
export const MIDTRANS_PROVIDER = { production: 'midtrans', sandbox: 'midtrans-sandbox' } as const satisfies Record<MidtransMode, string>
export const MIDTRANS_PROVIDERS = Object.values(MIDTRANS_PROVIDER)

function keysOf(mode: MidtransMode) {
  const env = process.env
  return mode === 'sandbox'
    ? { server: env.SANDBOX_MIDTRANS_SERVER_KEY ?? '', client: env.SANDBOX_NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? '', signature: env.SANDBOX_MIDTRANS_SIGNATURE_KEY ?? '' }
    : { server: env.MIDTRANS_SERVER_KEY ?? '', client: env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? '', signature: env.MIDTRANS_SIGNATURE_KEY ?? '' }
}

/** Kunci belum lengkap, atau kunci sandbox (SB-) terpasang di tempat kunci production */
export function midtransConfigured(mode: MidtransMode): boolean {
  const { server, client } = keysOf(mode)
  return Boolean(server && client) && !(mode === 'production' && [server, client].some((k) => k.startsWith('SB-')))
}

const host = (mode: MidtransMode) => (mode === 'production' ? 'midtrans.com' : 'sandbox.midtrans.com')
/** Alamat dan client key snap.js untuk browser */
export const snapClient = (mode: MidtransMode) => ({ url: `https://app.${host(mode)}/snap/snap.js`, clientKey: keysOf(mode).client })
const authHeader = (mode: MidtransMode) => `Basic ${Buffer.from(`${keysOf(mode).server}:`).toString('base64')}`

/** Mode saat transaksi dibuat; null = transaksi tidak dikenal */
export async function modeOfOrder(orderId: string): Promise<MidtransMode | null> {
  const row = await prisma.payment.findFirst({ where: { externalId: orderId, provider: { in: MIDTRANS_PROVIDERS } }, select: { provider: true } })
  return row && (row.provider === MIDTRANS_PROVIDER.sandbox ? 'sandbox' : 'production')
}

/** order_id = WED-<weddingId>-<waktu>; weddingId (cuid) tidak mengandung "-" */
export const weddingOrderId = (weddingId: string) => `WED-${weddingId}-${Date.now().toString(36)}`
export const weddingIdFromOrder = (orderId: string) => (orderId.startsWith('WED-') ? orderId.split('-')[1] ?? null : null)

export interface SnapTransactionInput {
  orderId: string
  /** Rincian tagihan; jumlahnya menjadi nominal transaksi */
  items: { name: string; price: number }[]
  customer: { name?: string | null; email?: string | null }
  finishUrl: string
}

export async function createSnapTransaction(input: SnapTransactionInput, mode: MidtransMode): Promise<{ token: string; redirect_url: string }> {
  const res = await fetch(`https://app.${host(mode)}/snap/v1/transactions`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: authHeader(mode) },
    body: JSON.stringify({
      transaction_details: { order_id: input.orderId, gross_amount: input.items.reduce((sum, i) => sum + i.price, 0) },
      item_details: input.items.map((i, n) => ({ id: `${input.orderId.slice(0, 46)}-${n + 1}`, price: i.price, quantity: 1, name: i.name.slice(0, 50) })),
      customer_details: {
        first_name: input.customer.name ?? undefined,
        email: input.customer.email ?? undefined,
      },
      callbacks: { finish: input.finishUrl },
    }),
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.token) {
    const msg = Array.isArray(data.error_messages) ? data.error_messages.join(', ') : `HTTP ${res.status}`
    throw new Error(`Midtrans: ${msg}`)
  }
  return data
}

export interface MidtransStatus {
  order_id: string
  status_code: string
  gross_amount: string
  transaction_status: string
  fraud_status?: string
  payment_type?: string
  signature_key?: string
  [key: string]: unknown
}

/**
 * Status terbaru dari Midtrans; null = pelanggan belum memilih metode bayar.
 * Melempar error bila Midtrans menolak/terganggu (mis. izin key kurang): itu BUKAN
 * berarti pembayaran gagal, jadi status yang tersimpan tidak boleh diubah.
 */
export async function fetchTransactionStatus(orderId: string, mode: MidtransMode): Promise<MidtransStatus | null> {
  const res = await fetch(`https://api.${host(mode)}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: 'application/json', Authorization: authHeader(mode) },
    cache: 'no-store',
  })
  const data = await res.json().catch(() => null)
  // 404 = transaksi belum dibuat di Midtrans (popup ditutup sebelum memilih metode)
  if (data?.status_code === '404') return null
  if (!res.ok || !data?.transaction_status || data.order_id !== orderId) {
    throw new Error(`Midtrans: status ${orderId} tidak bisa dicek (HTTP ${res.status} ${data?.error ?? data?.status_message ?? ''})`)
  }
  return data as MidtransStatus
}

/** signature_key = SHA512(order_id + status_code + gross_amount + Signature Secret Key) */
export function verifySignature(n: MidtransStatus, mode: MidtransMode): boolean {
  // Midtrans menandatangani notifikasi dengan key tersendiri, yang bisa berbeda dari server key
  const { signature, server } = keysOf(mode)
  const key = signature || server
  // Tanpa kunci, siapa pun bisa menghitung tanda tangannya sendiri
  if (!n.signature_key || !key) return false
  const expected = createHash('sha512')
    .update(`${n.order_id}${n.status_code}${n.gross_amount}${key}`)
    .digest('hex')
  return expected === n.signature_key
}

type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'

export function mapStatus(n: Pick<MidtransStatus, 'transaction_status' | 'fraud_status'>): PaymentStatus {
  switch (n.transaction_status) {
    case 'settlement':
      return 'PAID'
    case 'capture':
      return n.fraud_status === 'challenge' ? 'PENDING' : 'PAID'
    case 'deny':
    case 'cancel':
    case 'expire':
    case 'failure':
      return 'FAILED'
    case 'refund':
    case 'partial_refund':
      return 'REFUNDED'
    default:
      return 'PENDING'
  }
}

/**
 * Simpan status transaksi ke tabel Payment dan tandai undangan lunas bila PAID.
 * Aman dipanggil berulang (webhook bisa datang lebih dari sekali).
 */
export async function applyTransactionStatus(n: MidtransStatus): Promise<PaymentStatus> {
  // Tanpa order_id, Prisma mengabaikan filter dan mengenai transaksi orang lain
  if (!n.order_id) throw new Error('Midtrans: order_id kosong')
  const status = mapStatus(n)
  const db = prisma as any
  const payment = await db.payment.findFirst({ where: { provider: { in: MIDTRANS_PROVIDERS }, externalId: n.order_id } })
  if (!payment) return status

  // Nominal harus sama dengan yang dicatat saat transaksi dibuat
  if (Math.round(Number(n.gross_amount)) !== Math.round(Number(payment.amount))) {
    await db.payment.update({ where: { id: payment.id }, data: { status: 'FAILED', payload: { ...payment.payload, last: n, note: 'amount mismatch' } } })
    return 'FAILED'
  }

  // Jangan turunkan status yang sudah lunas karena notifikasi lama datang terlambat
  const next = payment.status === 'PAID' && status === 'PENDING' ? 'PAID' : status
  // Notifikasi Midtrans bisa datang bersamaan: hanya yang pertama mengubah status yang mengabari admin
  const { count: changed } = await db.payment.updateMany({ where: { id: payment.id, status: { not: next } }, data: { status: next } })
  await db.payment.update({
    where: { id: payment.id },
    data: { status: next, payload: { ...(payment.payload ?? {}), last: n } },
  })

  const weddingId = (payment.payload?.weddingId as string | undefined) ?? weddingIdFromOrder(n.order_id)
  // Uang uji coba tidak boleh menambah atau menarik saldo komisi reseller
  const realMoney = payment.provider === MIDTRANS_PROVIDER.production
  const items = payment.payload?.items as BillItems | undefined
  if (weddingId) {
    if (next === 'PAID') {
      await prisma.$transaction(async (tx) => {
        await settleBill(tx, weddingId, Math.round(Number(payment.amount)), items)
        if (realMoney) await settleCommission(tx, weddingId)
      })
    } else if (next === 'REFUNDED') {
      await prisma.$transaction(async (tx) => {
        const baseRefunded = await unsettleBill(tx, weddingId, items)
        if (realMoney && baseRefunded) await settleCommission(tx, weddingId, true)
      })
    }
    if (changed && (next === 'PAID' || next === 'REFUNDED')) {
      const wedding = await db.wedding.findFirst({ where: { id: weddingId }, select: { groomName: true, brideName: true, paidAt: true } })
      const test = payment.provider === MIDTRANS_PROVIDER.sandbox && 'Uji coba sandbox, bukan uang sungguhan'
      await recordActivity({ name: 'Midtrans', resellerId: payment.resellerId }, next === 'PAID' ? 'payment.online-paid' : 'payment.online-refunded', [
        wedding && joinNames(wedding.groomName, wedding.brideName), rupiah(Number(payment.amount)), test,
      ].filter(Boolean).join(' · '))
      notifyAdmin(next === 'PAID' ? '💰 Pembayaran online masuk' : '↩️ Pembayaran online dikembalikan', [
        wedding ? `Undangan: ${joinNames(wedding.groomName, wedding.brideName)}` : 'Undangannya sudah dihapus',
        `Nominal: ${rupiah(Number(payment.amount))}`,
        `Transaksi: ${n.order_id}`,
        test && `🧪 ${test}`,
        next === 'PAID' && wedding && !wedding.paidAt && (!items || items.base > 0) && '⚠️ Nominal kurang dari harga undangan sekarang, belum ditandai lunas.',
      ], '/admin/invitations')
    }
  }
  return next
}
