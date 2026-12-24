'use server'
/**
 * Pembayaran undangan manual (transfer bank atau QRIS): pelanggan mengunggah bukti
 * bayar, lalu Super Admin memeriksa dan mengonfirmasinya.
 */
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { v4 as uuidv4 } from 'uuid'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { saveFile } from '@/infrastructure/storage/files'
import { sniffImage, PHOTO_MIMES } from '@/lib/image-sniff'
import { getOfferedBankAccounts } from '@/lib/payment-methods'
import { getQris } from '@/lib/qris'
import { notifyAdmin, rupiah } from '@/lib/telegram'
import { joinNames } from '@/lib/event-kinds'
import { TRANSFER_PROVIDER, transferOrderId, type TransferPayload } from '@/lib/bank-transfer.shared'
import { logWeddingActivity } from '@/lib/activity'
import { billOf } from '@/lib/features.shared'

type Result = { success: true } | { success: false; error: string }

const MAX_PROOF_SIZE = 5 * 1024 * 1024 // 5MB

const ProofSchema = z.object({
  weddingId: z.string().min(1),
  method: z.enum(['bank', 'qris']),
  senderName: z.string().trim().min(2, 'Isi nama pengirim.').max(80),
  senderBank: z.string().trim().min(2, 'Isi bank atau e-wallet pengirim.').max(40),
  note: z.string().trim().max(300).optional(),
})

export async function submitTransferProofAction(formData: FormData): Promise<Result> {
  const ctx = await requireReseller()
  const parsed = ProofSchema.safeParse({
    weddingId: formData.get('weddingId'),
    method: formData.get('method') ?? 'bank',
    senderName: formData.get('senderName'),
    senderBank: formData.get('senderBank'),
    note: formData.get('note') || undefined,
  })
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' }
  const { weddingId, method, senderName, senderBank, note } = parsed.data

  const available = method === 'qris' ? (await getQris()).active : (await getOfferedBankAccounts()).length > 0
  if (!available) {
    return { success: false, error: 'Cara bayar ini sedang tidak aktif. Muat ulang halaman, lalu pilih cara lain.' }
  }

  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, deletedAt: null, ...weddingScope(ctx) },
    select: { id: true, resellerId: true, slug: true, price: true, paidAt: true, brideName: true, groomName: true, features: { select: { feature: true, price: true, paidAt: true } } },
  })
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  const { due, ...items } = billOf(wedding)
  if (due <= 0) return { success: false, error: wedding.paidAt ? 'Undangan ini sudah lunas.' : 'Undangan ini gratis, tidak perlu pembayaran.' }

  const file = formData.get('proof')
  if (!(file instanceof File) || file.size === 0) return { success: false, error: 'Pilih foto/screenshot bukti bayar.' }
  if (file.size > MAX_PROOF_SIZE) return { success: false, error: 'Ukuran bukti bayar maksimal 5MB.' }

  const buffer = Buffer.from(await file.arrayBuffer())
  const image = sniffImage(buffer)
  if (!image || !PHOTO_MIMES.includes(image.mime)) {
    return { success: false, error: 'Bukti bayar harus berupa gambar JPG, PNG, atau WEBP.' }
  }

  try {
    // Nama acak: bukti bayar tidak bisa ditebak dari slug undangan saja
    const proofUrl = await saveFile(`transfer-${wedding.slug}-${uuidv4()}.${image.ext}`, buffer, image.mime)
    const session = await getServerSession(authOptions)
    const db = prisma

    const payload: TransferPayload = { weddingId, method, items, proofUrl, senderName, senderBank, note, submittedBy: session?.user?.email ?? null }
    await db.$transaction([
      // Bukti lama yang belum diperiksa digantikan bukti baru
      db.payment.updateMany({
        where: { provider: TRANSFER_PROVIDER, status: 'PENDING', externalId: { startsWith: `TRF-${weddingId}-` } },
        data: { status: 'FAILED' },
      }),
      db.payment.create({
        data: {
          resellerId: wedding.resellerId,
          provider: TRANSFER_PROVIDER,
          externalId: transferOrderId(weddingId),
          amount: due,
          status: 'PENDING',
          payload,
        },
      }),
    ])
  } catch (err) {
    console.error('[submitTransferProofAction]', err)
    return { success: false, error: 'Bukti bayar gagal dikirim karena gangguan server. Coba lagi.' }
  }

  await logWeddingActivity('payment.proof', weddingId, `${rupiah(due)} lewat ${method === 'qris' ? 'QRIS' : 'transfer bank'}`)
  notifyAdmin('🧾 Bukti bayar baru, perlu diperiksa', [
    `Undangan: ${joinNames(wedding.groomName, wedding.brideName)}`,
    `Nominal: ${rupiah(due)}`,
    `Cara: ${method === 'qris' ? 'QRIS' : 'Transfer bank'}, dari ${senderBank} a.n. ${senderName}`,
    note && `Catatan: ${note}`,
  ], '/admin/invitations')

  revalidatePath(`/dashboard/weddings/${weddingId}/bayar`)
  revalidatePath('/admin', 'layout')
  return { success: true }
}
