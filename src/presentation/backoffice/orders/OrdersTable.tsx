'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Copy, Eye, Loader2, Palette, Trash2, WandSparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { OrderListItem } from '@/application/queries/order.queries'
import { eventKindOf } from '@/lib/event-kinds'
import { orderSections, orderText } from '@/lib/order-form'
import { formatWhatsapp, waLink } from '@/lib/phone'
import { useAlert } from '@/presentation/components/ui/AlertProvider'

interface Template { id: string; name: string; price: number }
interface Customer { id: string; name: string; email: string; phone: string | null }

export interface OrdersTableProps {
  orders: OrderListItem[]
  templates: Template[]
  emptyText: string
  /** Hanya untuk reseller: undangannya wajib dibuat untuk salah satu pelanggannya */
  customers?: Customer[]
  create: (orderId: string, templateId: string, customerId?: string) => Promise<{ success: true; id: string } | { success: false; error: string }>
  remove: (orderId: string) => Promise<{ success: boolean; error?: string }>
}

const day = (iso: string, timeZone = 'Asia/Jakarta') => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone })
const clock = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

export function OrdersTable({ orders, templates, emptyText, customers, create: createWedding, remove: removeOrder }: OrdersTableProps) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [isPending, startTransition] = useTransition()
  const [openId, setOpenId] = useState<string | null>(null)
  const [templateId, setTemplateId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [copied, setCopied] = useState(false)

  const designPath = (id: string) => (customers ? `/dashboard/weddings/${id}/editor` : `/admin/invitations/${id}/design`)
  const open = orders.find((o) => o.id === openId)
  const templateName = (id: string) => (id ? templates.find((t) => t.id === id)?.name ?? 'Tidak tersedia lagi' : 'Belum dipilih')
  // Template satu nama tidak bisa menampung dua nama, dan sebaliknya
  const fitting = open ? templates.filter((t) => eventKindOf(t.name).single === (open.data.people.length === 1)) : []
  const sections = open ? orderSections(open.data, templateName(open.data.templateId)) : []

  const show = (order: OrderListItem) => {
    setCopied(false)
    setTemplateId(templates.some((t) => t.id === order.data.templateId) ? order.data.templateId : '')
    // Pelanggan yang nomornya sama dengan pemesan langsung terpilih
    setCustomerId(customers?.find((c) => c.phone === order.whatsapp)?.id ?? '')
    setOpenId(order.id)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(orderText(sections))
      setCopied(true)
    } catch {
      showAlert('Belum tersalin', 'Browser menolak menyalin. Pilih teksnya lalu salin manual.', 'error')
    }
  }

  const create = (order: OrderListItem) => startTransition(async () => {
    const res = await createWedding(order.id, templateId, customerId)
    if (res.success) router.push(designPath(res.id))
    else {
      showAlert('Belum bisa dibuat', res.error, 'error')
      router.refresh()
    }
  })

  const remove = (order: OrderListItem) =>
    showAlert('Hapus pesanan?', `Isian ${order.title} dari ${order.customerName} akan dihapus dan tidak bisa dikembalikan.${order.wedding ? ' Undangannya tetap ada.' : ''}`, 'confirm', () =>
      startTransition(async () => {
        const res = await removeOrder(order.id)
        if (!res.success) showAlert('Gagal', res.error ?? 'Pesanan gagal dihapus.', 'error')
        router.refresh()
      }))

  if (!orders.length) return <p className="rounded-md border bg-card px-6 py-14 text-center text-sm text-muted-foreground">{emptyText}</p>

  return (
    <>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Masuk</TableHead>
              <TableHead>Pemesan</TableHead>
              <TableHead>Undangan</TableHead>
              <TableHead>Acara</TableHead>
              <TableHead>Template</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="text-sm">{day(o.createdAt)}<span className="block text-xs text-muted-foreground">{clock(o.createdAt)}</span></TableCell>
                <TableCell>
                  <span className="font-medium">{o.customerName}</span>
                  <a href={waLink(o.whatsapp)} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary hover:underline">{formatWhatsapp(o.whatsapp)}</a>
                </TableCell>
                <TableCell className="font-medium">{o.title}</TableCell>
                <TableCell className="text-sm">{day(`${o.data.events[0].date}T00:00:00Z`, 'UTC')}<span className="block text-xs text-muted-foreground">{o.data.events.map((e) => e.name).join(', ')}</span></TableCell>
                <TableCell className="text-sm">{templateName(o.data.templateId)}</TableCell>
                <TableCell>{o.wedding ? <Badge variant="secondary">Sudah dibuat</Badge> : <Badge>Baru</Badge>}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => show(o)}><Eye /> Lihat isian</Button>
                    <Button variant="ghost" size="sm" onClick={() => remove(o)} disabled={isPending} className="text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 /> Hapus</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(open)} onOpenChange={(on) => { if (!on) setOpenId(null) }}>
        {open && (
          <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-3xl">
            <DialogTitle className="pr-8 text-lg font-semibold">{open.title}</DialogTitle>
            <DialogDescription>Dikirim {day(open.createdAt)} pukul {clock(open.createdAt)} WIB</DialogDescription>
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {sections.map((s, i) => (
                <section key={i} className="min-w-0">
                  <h3 className="border-b pb-1.5 text-sm font-semibold text-foreground">{s.title}</h3>
                  <dl className="mt-2 space-y-1.5">
                    {s.rows.map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="whitespace-pre-line break-words text-foreground">
                          {/^https?:/.test(value) ? <a href={value} target="_blank" rel="noopener noreferrer nofollow" className="text-primary hover:underline">{value}</a> : value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-end sm:justify-between">
              <Button variant="outline" onClick={copy}><Copy /> {copied ? 'Tersalin' : 'Salin semua'}</Button>
              {open.wedding ? (
                <Button nativeButton={false} render={<Link href={designPath(open.wedding.id)} />}><Palette /> Buka desain undangan</Button>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
                  {customers && (
                    <label className="text-xs text-muted-foreground">
                      Pelanggan
                      <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 block h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground sm:w-60">
                        <option value="">Pilih pelanggan</option>
                        {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                      </select>
                    </label>
                  )}
                  <label className="text-xs text-muted-foreground">
                    Template
                    <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} className="mt-1 block h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground sm:w-60">
                      <option value="">Pilih template</option>
                      {fitting.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </label>
                  <Button className="h-9" onClick={() => create(open)} disabled={isPending || !templateId || Boolean(customers && !customerId)}>
                    {isPending ? <Loader2 className="animate-spin" /> : <WandSparkles />} Buat undangan
                  </Button>
                </div>
              )}
            </div>
            {!open.wedding && customers && !customerId && (
              <p className="rounded-lg bg-muted px-3 py-2.5 text-sm text-foreground">
                Pemesan belum punya akun?{' '}
                <Link href={`/dashboard/customers?pesanan=${open.id}`} className="font-semibold text-primary underline underline-offset-2">Tambahkan sebagai pelanggan</Link>, lalu kembali ke pesanan ini.
              </p>
            )}
            {!open.wedding && <p className="text-xs text-muted-foreground">Isian di atas langsung masuk ke undangan sebagai draft. Foto, cerita, dan lagu masih contoh template, jadi ganti sebelum terbit.</p>}
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
