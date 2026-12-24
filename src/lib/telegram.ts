/**
 * SERVER LIB — Notifikasi Telegram untuk admin (pesanan, pembayaran, akun baru).
 *
 * Env: TELEGRAM_BOT_TOKEN (dari @BotFather). Kosong = notifikasi mati.
 * Chat tujuan dipilih Super Admin di Pengaturan dan disimpan di SiteSetting.
 */
import { after } from 'next/server'
import { prisma } from '@/lib/prisma'
import { siteUrl } from '@/lib/site-url'

export interface TelegramChat { id: string; name: string }

const CHAT_KEY = 'telegram.chat'
const token = () => process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
export const telegramConfigured = () => Boolean(token())

async function call<T>(method: string, body: Record<string, unknown>): Promise<T> {
  let data: { ok?: boolean; result?: T; description?: string }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    data = await res.json()
  } catch {
    // Error asli bisa memuat alamat berisi token, jadi tidak diteruskan ke log
    throw new Error('Telegram tidak bisa dihubungi.')
  }
  if (!data.ok) throw new Error(`Telegram menolak: ${data.description ?? 'tanpa keterangan'}`)
  return data.result as T
}

export async function getTelegramChat(): Promise<TelegramChat | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key: CHAT_KEY } })
  if (!row?.value) return null
  try {
    const chat = JSON.parse(row.value)
    return chat?.id ? { id: String(chat.id), name: String(chat.name ?? '') } : null
  } catch {
    return null
  }
}

export async function saveTelegramChat(chat: TelegramChat | null): Promise<void> {
  if (!chat) {
    await prisma.siteSetting.deleteMany({ where: { key: CHAT_KEY } })
    return
  }
  const value = JSON.stringify(chat)
  await prisma.siteSetting.upsert({ where: { key: CHAT_KEY }, create: { key: CHAT_KEY, value }, update: { value } })
}

interface RawChat { id: number; title?: string; first_name?: string; last_name?: string; username?: string }

/** Chat yang baru-baru ini mengirim pesan ke bot */
export async function recentTelegramChats(): Promise<TelegramChat[]> {
  const updates = await call<{ message?: { chat: RawChat }; my_chat_member?: { chat: RawChat } }[]>('getUpdates', {
    limit: 100,
    allowed_updates: ['message', 'my_chat_member'],
  })
  const chats = new Map<string, TelegramChat>()
  for (const u of updates.reverse()) {
    const c = u.message?.chat ?? u.my_chat_member?.chat
    if (!c || chats.has(String(c.id))) continue
    const name = c.title ?? [c.first_name, c.last_name].filter(Boolean).join(' ')
    chats.set(String(c.id), { id: String(c.id), name: `${name || 'Tanpa nama'}${c.username ? ` (@${c.username})` : ''}` })
  }
  return [...chats.values()].slice(0, 10)
}

export const sendTelegram = (chatId: string, text: string) =>
  call('sendMessage', { chat_id: chatId, text: text.slice(0, 4000), link_preview_options: { is_disabled: true } })

/**
 * Kabari admin tanpa menunda atau menggagalkan pekerjaan utama.
 * `path` = halaman admin yang perlu dibuka, mis. /admin/invitations
 */
export function notifyAdmin(title: string, lines: (string | null | undefined | false)[] = [], path?: string): void {
  if (!telegramConfigured()) return
  const send = async () => {
    try {
      const chat = await getTelegramChat()
      if (!chat) return
      const text = [title, ...lines.filter(Boolean), path && `\n${siteUrl()}${path}`].filter(Boolean).join('\n')
      await sendTelegram(chat.id, text)
    } catch (err) {
      console.error('[telegram]', err instanceof Error ? err.message : 'gagal mengirim')
    }
  }
  try {
    after(send)
  } catch {
    // Di luar request (mis. skrip): kirim langsung
    void send()
  }
}

export const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`
