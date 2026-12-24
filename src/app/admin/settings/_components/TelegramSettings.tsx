'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Search, Send } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import type { TelegramChat } from '@/lib/telegram'
import { connectTelegramAction, disconnectTelegramAction, findTelegramChatsAction, testTelegramAction } from '../_actions/telegram.actions'

export function TelegramSettings({ configured, chat }: { configured: boolean; chat: TelegramChat | null }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [chats, setChats] = useState<TelegramChat[] | null>(null)
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<{ success: true } | { success: false; error: string }>, done: string) =>
    startTransition(async () => {
      const res = await action().catch(() => ({ success: false as const, error: 'Terjadi kesalahan.' }))
      if (!res.success) { showAlert('Gagal', res.error, 'error'); return }
      setChats(null)
      showAlert('Berhasil', done, 'success')
      router.refresh()
    })

  const find = () =>
    startTransition(async () => {
      const res = await findTelegramChatsAction().catch(() => ({ success: false as const, error: 'Terjadi kesalahan.' }))
      if (res.success) setChats(res.chats)
      else showAlert('Gagal', res.error, 'error')
    })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-sky-500/10 rounded-lg"><Send className="w-5 h-5 text-sky-500" /></div>
        <div className="space-y-1">
          <CardTitle className="text-base">Notifikasi Telegram</CardTitle>
          <CardDescription className="text-xs">
            Kabar otomatis saat ada akun baru, undangan baru, bukti bayar, pembayaran online, dan undangan terbit.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {!configured ? (
          <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>Di Telegram, buka <b className="text-foreground">@BotFather</b>, kirim <code>/newbot</code>, lalu salin token yang diberikan.</li>
            <li>Isi token itu sebagai variabel <code className="text-foreground">TELEGRAM_BOT_TOKEN</code> di pengaturan server, lalu jalankan ulang aplikasi.</li>
            <li>Buka lagi halaman ini untuk memilih chat tujuan.</li>
          </ol>
        ) : (
          <>
            {chat ? (
              <p>Dikirim ke <b>{chat.name || chat.id}</b>.</p>
            ) : (
              <p className="text-muted-foreground">
                Kirim pesan apa saja ke bot Anda di Telegram (atau masukkan bot ke grup), lalu tekan <b className="text-foreground">Cari chat</b> dan pilih chat Anda.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {chat && (
                <Button type="button" size="sm" disabled={isPending} onClick={() => run(testTelegramAction, 'Pesan percobaan terkirim. Cek Telegram Anda.')}>
                  <Send className="w-4 h-4" /> Kirim pesan percobaan
                </Button>
              )}
              <Button type="button" size="sm" variant={chat ? 'outline' : 'default'} disabled={isPending} onClick={find}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} {chat ? 'Ganti chat' : 'Cari chat'}
              </Button>
              {chat && (
                <Button type="button" size="sm" variant="ghost" disabled={isPending} onClick={() => run(disconnectTelegramAction, 'Notifikasi Telegram dimatikan.')}>
                  Matikan
                </Button>
              )}
            </div>
            {chats && (chats.length === 0 ? (
              <p className="text-muted-foreground">Belum ada chat. Kirim pesan ke bot dulu, lalu cari lagi.</p>
            ) : (
              <ul className="divide-y rounded-lg border">
                {chats.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 p-3">
                    <span className="min-w-0 truncate">{c.name}</span>
                    <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={() => run(() => connectTelegramAction(c), `Notifikasi dikirim ke ${c.name}.`)}>
                      Pilih
                    </Button>
                  </li>
                ))}
              </ul>
            ))}
          </>
        )}
      </CardContent>
    </Card>
  )
}
