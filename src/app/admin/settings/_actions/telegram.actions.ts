'use server'
/**
 * Server Actions — Tujuan notifikasi Telegram (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireSuperAdmin } from '@/lib/session'
import { getTelegramChat, recentTelegramChats, saveTelegramChat, sendTelegram, type TelegramChat } from '@/lib/telegram'
import { logActivity } from '@/lib/activity'

type Result = { success: true } | { success: false; error: string }

const fail = (err: unknown): { success: false; error: string } => ({
  success: false,
  error: err instanceof Error && err.message.startsWith('Telegram') ? err.message : 'Terjadi gangguan server. Coba lagi.',
})

export async function findTelegramChatsAction(): Promise<{ success: true; chats: TelegramChat[] } | { success: false; error: string }> {
  await requireSuperAdmin()
  try {
    return { success: true, chats: await recentTelegramChats() }
  } catch (err) {
    return fail(err)
  }
}

const ChatSchema = z.object({ id: z.string().regex(/^-?\d{1,20}$/), name: z.string().max(200) })

/** Simpan tujuan hanya bila pesan percobaan benar-benar terkirim */
export async function connectTelegramAction(input: TelegramChat): Promise<Result> {
  await requireSuperAdmin()
  const parsed = ChatSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Chat tidak valid.' }
  try {
    await sendTelegram(parsed.data.id, '✅ Notifikasi AA Printech aktif. Pesanan dan pembayaran baru akan dikabarkan di sini.')
    await saveTelegramChat(parsed.data)
    await logActivity('settings.updated', 'Notifikasi Telegram disambungkan')
  } catch (err) {
    return fail(err)
  }
  revalidatePath('/admin/settings')
  return { success: true }
}

export async function testTelegramAction(): Promise<Result> {
  await requireSuperAdmin()
  try {
    const chat = await getTelegramChat()
    if (!chat) return { success: false, error: 'Belum ada chat tujuan.' }
    await sendTelegram(chat.id, '🔔 Pesan percobaan dari AA Printech.')
    return { success: true }
  } catch (err) {
    return fail(err)
  }
}

export async function disconnectTelegramAction(): Promise<Result> {
  await requireSuperAdmin()
  try {
    await saveTelegramChat(null)
    await logActivity('settings.updated', 'Notifikasi Telegram diputus')
  } catch (err) {
    return fail(err)
  }
  revalidatePath('/admin/settings')
  return { success: true }
}
