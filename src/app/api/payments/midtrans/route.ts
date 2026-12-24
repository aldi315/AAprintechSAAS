/**
 * Webhook notifikasi Midtrans.
 * Daftarkan di Midtrans Dashboard → Settings → Payment → Notification URL:
 *   https://<domain>/api/payments/midtrans
 */
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { applyTransactionStatus, fetchTransactionStatus, verifySignature, type MidtransStatus } from '@/lib/midtrans'

export async function POST(request: Request) {
  let body: MidtransStatus
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 })
  }

  if (!body?.order_id || !verifySignature(body)) {
    console.warn('[midtrans] notifikasi ditolak: tanda tangan tidak cocok. Periksa MIDTRANS_SIGNATURE_KEY')
    return NextResponse.json({ ok: false, error: 'invalid signature' }, { status: 403 })
  }

  // Konfirmasi ulang ke API Midtrans agar status yang dipakai adalah yang terbaru
  let latest: MidtransStatus
  try {
    latest = (await fetchTransactionStatus(body.order_id)) ?? body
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
