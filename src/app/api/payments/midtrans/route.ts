/**
 * Webhook notifikasi Midtrans.
 * Daftarkan di Midtrans Dashboard → Settings → Payment → Notification URL:
 *   https://<domain>/api/payments/midtrans
 * Alamatnya sama untuk akun production dan sandbox.
 */
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { applyTransactionStatus, fetchTransactionStatus, modeOfOrder, verifySignature, type MidtransStatus } from '@/lib/midtrans'

export async function POST(request: Request) {
  let body: MidtransStatus
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 })
  }

  // Transaksi yang tercatat hanya boleh dikabari dengan kunci mode-nya sendiri: kunci sandbox tidak bisa
  // melunasi transaksi production. Yang tidak tercatat (tombol tes di Midtrans) boleh dari keduanya.
  const recorded = typeof body?.order_id === 'string' && body.order_id ? await modeOfOrder(body.order_id) : null
  const mode = body?.order_id ? (recorded ? [recorded] : (['production', 'sandbox'] as const)).find((m) => verifySignature(body, m)) : undefined
  if (!mode) {
    console.warn(`[midtrans] notifikasi ditolak: tanda tangan tidak cocok. Periksa ${recorded === 'sandbox' ? 'SANDBOX_' : ''}MIDTRANS_SIGNATURE_KEY`)
    return NextResponse.json({ ok: false, error: 'invalid signature' }, { status: 403 })
  }

  // Konfirmasi ulang ke API Midtrans agar status yang dipakai adalah yang terbaru
  let latest: MidtransStatus
  try {
    latest = (await fetchTransactionStatus(body.order_id, mode)) ?? body
  } catch (e) {
    // 503 agar Midtrans mengirim ulang notifikasi ini nanti
    console.error('[midtrans] status check failed', e)
    return NextResponse.json({ ok: false, error: 'status unavailable' }, { status: 503 })
  }
  const status = await applyTransactionStatus(latest)

  revalidatePath('/dashboard/weddings')
  revalidatePath('/admin/invitations')
  return NextResponse.json({ ok: true, status })
}
