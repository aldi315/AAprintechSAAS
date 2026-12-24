'use server'
/** Server Actions — nyalakan / matikan cara bayar (Super Admin) */
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/activity'
import { fetchTransactionStatus, midtransConfigured, type MidtransMode } from '@/lib/midtrans'
import { MIDTRANS_MODE_KEY, PAYMENT_SWITCH_KEYS, type PaymentSwitch } from '@/lib/payment-methods'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'

const LABEL: Record<PaymentSwitch, string> = { midtrans: 'Midtrans', bank: 'Transfer bank' }

export async function setPaymentMethodAction(method: PaymentSwitch, active: boolean): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  if (!Object.hasOwn(PAYMENT_SWITCH_KEYS, method)) return { success: false, error: 'Cara bayar tidak dikenal.' }
  const key = PAYMENT_SWITCH_KEYS[method]
  const value = active === true ? 'on' : 'off'
  try {
    await prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } })
  } catch (err) {
    console.error('[setPaymentMethodAction]', err)
    return { success: false, error: 'Cara bayar gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', `${LABEL[method]} ${active === true ? 'aktif' : 'nonaktif'}`)
  revalidatePath('/admin/settings')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

/** Pindah mode Midtrans. Kuncinya dicoba dulu ke Midtrans, supaya pembayaran tidak mati karena salah kunci. */
export async function setMidtransModeAction(mode: MidtransMode): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  if (mode !== 'production' && mode !== 'sandbox') return { success: false, error: 'Mode tidak dikenal.' }
  if (!midtransConfigured(mode)) return { success: false, error: `Kunci ${mode} belum dipasang dengan benar di server.` }
  try {
    // Transaksi yang tidak ada: "tidak ditemukan" berarti kuncinya diterima
    await fetchTransactionStatus('cek-kunci', mode)
  } catch (err) {
    console.error('[setMidtransModeAction]', err)
    return { success: false, error: `Midtrans menolak kunci ${mode}, atau sedang tidak bisa dihubungi. Periksa kuncinya di server. Mode tidak diubah.` }
  }
  try {
    await prisma.siteSetting.upsert({ where: { key: MIDTRANS_MODE_KEY }, create: { key: MIDTRANS_MODE_KEY, value: mode }, update: { value: mode } })
  } catch (err) {
    console.error('[setMidtransModeAction]', err)
    return { success: false, error: 'Mode gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', `Midtrans mode ${mode}`)
  revalidatePath('/admin/settings')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}
