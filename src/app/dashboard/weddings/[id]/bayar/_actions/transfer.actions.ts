'use server'
/**
 * Pembayaran undangan lewat transfer bank manual: pelanggan mengunggah bukti
 * transfer, lalu Super Admin memeriksa dan mengonfirmasinya.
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
import { getBankAccounts } from '@/lib/bank-transfer'
import { TRANSFER_PROVIDER, transferOrderId, type TransferPayload } from '@/lib/bank-transfer.shared'

type Result = { success: true } | { success: false; error: string }

const MAX_PROOF_SIZE = 5 * 1024 * 1024 // 5MB

const ProofSchema = z.object({
  weddingId: z.string().min(1),
  senderName: z.string().trim().min(2, 'Isi nama pemilik rekening pengirim.').max(80),
  senderBank: z.string().trim().min(2, 'Isi bank pengirim.').max(40),
  note: z.string().trim().max(300).optional(),
})

export async function submitTransferProofAction(formData: FormData): Promise<Result> {
  const ctx = await requireReseller()
  const parsed = ProofSchema.safeParse({
    weddingId: formData.get('weddingId'),
    senderName: formData.get('senderName'),
    senderBank: formData.get('senderBank'),
    note: formData.get('note') || undefined,
  })
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' }
  const { weddingId, senderName, senderBank, note } = parsed.data

  if (!(await getBankAccounts()).length) {
    return { success: false, error: 'Pembayaran transfer belum diaktifkan. Hubungi admin.' }
  }

  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, deletedAt: null, ...weddingScope(ctx) },
    select: { id: true, resellerId: true, slug: true, price: true, paidAt: true },
  })
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  if (wedding.paidAt) return { success: false, error: 'Undangan ini sudah lunas.' }
  if (!(wedding.price > 0)) return { success: false, error: 'Undangan ini gratis, tidak perlu pembayaran.' }

  const file = formData.get('proof')
  if (!(file instanceof File) || file.size === 0) return { success: false, error: 'Pilih foto/screenshot bukti transfer.' }
  if (file.size > MAX_PROOF_SIZE) return { success: false, error: 'Ukuran bukti transfer maksimal 5MB.' }

  const buffer = Buffer.from(await file.arrayBuffer())
  const image = sniffImage(buffer)
  if (!image || !PHOTO_MIMES.includes(image.mime)) {
    return { success: false, error: 'Bukti transfer harus berupa gambar JPG, PNG, atau WEBP.' }
  }

  try {
    // Nama acak: bukti transfer tidak bisa ditebak dari slug undangan saja
    const proofUrl = await saveFile(`transfer-${wedding.slug}-${uuidv4()}.${image.ext}`, buffer, image.mime)
    const session = await getServerSession(authOptions)
    const db = prisma as any

    const payload: TransferPayload = { weddingId, proofUrl, senderName, senderBank, note, submittedBy: session?.user?.email ?? null }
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
          amount: Math.round(wedding.price),
          status: 'PENDING',
          payload,
        },
      }),
    ])
  } catch (err) {
    console.error('[submitTransferProofAction]', err)
    return { success: false, error: 'Bukti transfer gagal dikirim karena gangguan server. Coba lagi.' }
  }

  revalidatePath(`/dashboard/weddings/${weddingId}/bayar`)
  revalidatePath('/admin', 'layout')
  return { success: true }
}
