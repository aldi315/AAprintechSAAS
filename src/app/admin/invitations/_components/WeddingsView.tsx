'use client'
import { joinNames } from '@/lib/event-kinds'
import { invitationPath } from '@/lib/wedding-meta'

import { useMemo, useState } from 'react'
import { Plus, Search, Edit2, Trash2, ExternalLink, Users, Palette, X } from 'lucide-react'
import { WeddingModal } from './WeddingModal'
import { ExtendDialog } from './ExtendDialog'
import { activeLabel, activeUntil, isExpired } from '@/lib/active-period'
import { deleteWedding, deleteWeddings, setWeddingPaid } from '@/application/actions/wedding.actions'
import { PaymentBadge } from '@/presentation/backoffice/ui'
import { billOf } from '@/lib/features.shared'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { FilterSelect, naturalCompare } from '@/presentation/backoffice/FilterSelect'
import { TransferReviewDialog, type PendingTransfer } from './TransferReviewDialog'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua status' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
  { value: 'expired', label: 'Masa aktif berakhir' },
]

const PAYMENT_OPTIONS = [
  { value: 'all', label: 'Semua pembayaran' },
  { value: 'proof', label: 'Bukti bayar perlu dicek' },
  { value: 'unpaid', label: 'Menunggu pembayaran' },
  { value: 'paid', label: 'Lunas' },
  { value: 'free', label: 'Gratis' },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'name-asc', label: 'Nama A–Z' },
  { value: 'name-desc', label: 'Nama Z–A' },
  { value: 'views-desc', label: 'Paling banyak dilihat' },
  { value: 'price-desc', label: 'Harga termahal' },
  { value: 'price-asc', label: 'Harga termurah' },
]

const isAAPrintech = (w: any) => w.reseller?.owner?.role === 'SUPER_ADMIN'
const dueOf = (w: any) => billOf(w).due
const totalOf = (w: any): number => w.features.reduce((sum: number, f: any) => sum + f.price, w.price)
const coupleName = (w: any) => joinNames(w.brideName, w.groomName)

export function WeddingsView({ weddings, resellers, templates, pendingTransfers = {}, initialPayment = 'all', initialSearch = '' }: { weddings: any[], resellers: any[], templates: any[], pendingTransfers?: Record<string, PendingTransfer>, initialPayment?: string, initialSearch?: string }) {
  const { showAlert } = useAlert()
  const router = useRouter()
  const [search, setSearch] = useState(initialSearch)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWedding, setEditingWedding] = useState<any>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkDeleting, setBulkDeleting] = useState(false)

  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState(initialPayment)
  const [reviewing, setReviewing] = useState<any>(null)
  const [extending, setExtending] = useState<any>(null)
  const [ownerFilter, setOwnerFilter] = useState('all')
  const [templateFilter, setTemplateFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  const ownerOptions = useMemo(() => {
    const names = new Set<string>()
    weddings.forEach(w => { if (!isAAPrintech(w) && w.reseller?.businessName) names.add(w.reseller.businessName) })
    return [
      { value: 'all', label: 'Semua pemilik' },
      { value: 'aaprintech', label: 'AA Printech' },
      ...[...names].sort(naturalCompare).map(n => ({ value: `r:${n}`, label: `Reseller: ${n}` })),
    ]
  }, [weddings])

  const templateOptions = useMemo(() => {
    const used = new Set(weddings.map(w => w.templateId))
    return [
      { value: 'all', label: 'Semua template' },
      ...templates
        .filter(t => used.has(t.id))
        .sort((a, b) => naturalCompare(a.name, b.name))
        .map(t => ({ value: t.id, label: t.name })),
    ]
  }, [weddings, templates])

  const filteredWeddings = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = weddings.filter(w => {
      if (q) {
        const haystack = [w.brideName, w.groomName, w.slug, w.customer?.name, w.customer?.email, w.reseller?.businessName, w.template?.name]
          .filter(Boolean).join(' ').toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (statusFilter === 'expired' ? !(w.status === 'PUBLISHED' && isExpired(w)) : statusFilter !== 'all' && w.status !== statusFilter) return false
      if (paymentFilter === 'free' && totalOf(w) > 0) return false
      if (paymentFilter === 'proof' && !(pendingTransfers[w.id] && dueOf(w) > 0)) return false
      if (paymentFilter === 'paid' && !(totalOf(w) > 0 && dueOf(w) === 0)) return false
      if (paymentFilter === 'unpaid' && !(dueOf(w) > 0)) return false
      if (ownerFilter === 'aaprintech' && !isAAPrintech(w)) return false
      if (ownerFilter.startsWith('r:') && (isAAPrintech(w) || w.reseller?.businessName !== ownerFilter.slice(2))) return false
      if (templateFilter !== 'all' && w.templateId !== templateFilter) return false
      return true
    })
    const time = (w: any) => new Date(w.createdAt).getTime()
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'oldest': return time(a) - time(b)
        case 'name-asc': return naturalCompare(coupleName(a), coupleName(b))
        case 'name-desc': return naturalCompare(coupleName(b), coupleName(a))
        case 'views-desc': return (b.viewCount ?? 0) - (a.viewCount ?? 0) || time(b) - time(a)
        case 'price-desc': return totalOf(b) - totalOf(a) || time(b) - time(a)
        case 'price-asc': return totalOf(a) - totalOf(b) || time(b) - time(a)
        default: return time(b) - time(a)
      }
    })
  }, [weddings, search, statusFilter, paymentFilter, ownerFilter, templateFilter, sort, pendingTransfers])

  // Hanya undangan yang terlihat (sesuai filter) yang ikut dihapus
  const selectedVisible = filteredWeddings.filter(w => selected.has(w.id))
  const allVisibleSelected = filteredWeddings.length > 0 && selectedVisible.length === filteredWeddings.length
  const toggleOne = (id: string, on: boolean) =>
    setSelected(prev => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const toggleAllVisible = (on: boolean) =>
    setSelected(prev => {
      const next = new Set(prev)
      filteredWeddings.forEach(w => (on ? next.add(w.id) : next.delete(w.id)))
      return next
    })

  const handleBulkDelete = () => {
    const ids = selectedVisible.map(w => w.id)
    if (ids.length === 0) return
    const published = selectedVisible.filter(w => w.status === 'PUBLISHED').length
    showAlert(
      'Hapus undangan terpilih',
      `Hapus ${ids.length} undangan beserta tamu, RSVP, dan acaranya? Tindakan ini tidak bisa dibatalkan.` +
        (published ? ` ${published} di antaranya sudah terbit dan tautannya tidak akan bisa dibuka lagi.` : ''),
      'confirm',
      async () => {
        setBulkDeleting(true)
        const res = await deleteWeddings(ids)
        setBulkDeleting(false)
        if (res.success) {
          setSelected(new Set())
          showAlert('Berhasil', `${res.count} undangan dihapus`, 'success')
          router.refresh()
        } else {
          showAlert('Gagal', res.error ?? 'Undangan gagal dihapus.', 'error')
        }
      }
    )
  }

  const hasFilter = search !== '' || statusFilter !== 'all' || paymentFilter !== 'all' || ownerFilter !== 'all' || templateFilter !== 'all'
  const resetFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setPaymentFilter('all')
    setOwnerFilter('all')
    setTemplateFilter('all')
  }

  const handleEdit = (wedding: any) => {
    setEditingWedding(wedding)
    setIsModalOpen(true)
  }

  const [payingId, setPayingId] = useState<string | null>(null)

  const handlePaid = (wedding: any, paid: boolean) => {
    const amount = `Rp ${dueOf(wedding).toLocaleString('id-ID')}`
    showAlert(
      paid ? 'Konfirmasi pembayaran' : 'Batalkan konfirmasi',
      paid
        ? `Tandai undangan ${coupleName(wedding)} sudah dibayar ${amount}? ${wedding.price > 0 && !wedding.paidAt ? 'Setelah itu pemiliknya bisa menerbitkan undangan.' : 'Setelah itu fitur tambahannya aktif.'}`
        : `Batalkan status lunas undangan ${coupleName(wedding)}?${wedding.features.length ? ' Fitur tambahan yang dibayar ikut nonaktif.' : ''}`,
      'confirm',
      async () => {
        setPayingId(wedding.id)
        const res = await setWeddingPaid(wedding.id, paid)
        if (res.success) {
          showAlert('Berhasil', paid ? 'Undangan ditandai lunas' : 'Status lunas dibatalkan', 'success')
          router.refresh()
        } else {
          showAlert('Gagal', res.error ?? 'Status pembayaran gagal diubah.', 'error')
        }
        setPayingId(null)
      }
    )
  }

  const handleDelete = (id: string) => {
    showAlert(
      'Konfirmasi Hapus',
      'Apakah Anda yakin ingin menghapus undangan ini?',
      'confirm',
      async () => {
        setDeletingId(id)
        const res = await deleteWedding(id)
        if (res.success) {
          toggleOne(id, false)
          showAlert('Berhasil', 'Undangan dihapus', 'success')
          router.refresh()
        } else {
          showAlert('Gagal', res.error, 'error')
        }
        setDeletingId(null)
      }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Undangan (Weddings)</h1>
          <p className="text-muted-foreground mt-1 text-sm">Kelola data undangan pernikahan dari semua tenant</p>
        </div>
        <Button
          onClick={() => {
            setEditingWedding(null)
            setIsModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Buat Undangan
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Cari mempelai, slug, pelanggan, reseller..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={STATUS_OPTIONS} className="sm:w-36" />
            <FilterSelect label="Pembayaran" value={paymentFilter} onChange={setPaymentFilter} options={PAYMENT_OPTIONS} className="sm:w-48" />
            <FilterSelect label="Pemilik" value={ownerFilter} onChange={setOwnerFilter} options={ownerOptions} />
            <FilterSelect label="Template" value={templateFilter} onChange={setTemplateFilter} options={templateOptions} />
            <FilterSelect label="Urutkan" value={sort} onChange={setSort} options={SORT_OPTIONS} className="sm:w-48" />
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>
            Menampilkan <span className="font-semibold text-foreground">{filteredWeddings.length}</span> dari {weddings.length} undangan
          </span>
          {hasFilter && (
            <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              <X className="w-3.5 h-3.5" />
              Reset filter
            </button>
          )}
        </div>

        {selectedVisible.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-sm">
            <span className="font-semibold text-foreground">{selectedVisible.length} undangan dipilih</span>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete} disabled={bulkDeleting}>
              <Trash2 className="w-4 h-4 mr-1.5" />
              {bulkDeleting ? 'Menghapus…' : 'Hapus terpilih'}
            </Button>
            <button type="button" onClick={() => setSelected(new Set())} className="font-medium text-muted-foreground hover:text-foreground hover:underline">
              Batal pilih
            </button>
          </div>
        )}

        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allVisibleSelected}
                    indeterminate={selectedVisible.length > 0 && !allVisibleSelected}
                    onCheckedChange={(on) => toggleAllVisible(Boolean(on))}
                    disabled={filteredWeddings.length === 0}
                    aria-label="Pilih semua undangan yang tampil"
                  />
                </TableHead>
                <TableHead>Mempelai</TableHead>
                <TableHead>Pemilik</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pembayaran</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWeddings.map((wedding) => (
                <TableRow key={wedding.id} data-state={selected.has(wedding.id) ? 'selected' : undefined}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(wedding.id)}
                      onCheckedChange={(on) => toggleOne(wedding.id, Boolean(on))}
                      aria-label={`Pilih undangan ${coupleName(wedding)}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{coupleName(wedding)}</span>
                      <Link href={invitationPath(wedding.slug)} target="_blank" className="text-sm text-primary hover:underline flex items-center gap-1 mt-0.5">
                        /invitation/{wedding.slug} <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    {/* Pelanggan AA Printech, atau reseller (dan pelanggannya) */}
                    <p className="text-sm">
                      {wedding.reseller?.owner?.role === 'SUPER_ADMIN' ? 'AA Printech' : `Reseller: ${wedding.reseller?.businessName ?? '-'}`}
                    </p>
                    {wedding.customer && (
                      <p className="text-xs text-muted-foreground">{wedding.customer.name} ({wedding.customer.email})</p>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {wedding.template?.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      wedding.status === 'PUBLISHED' ? 'default' :
                      wedding.status === 'DRAFT' ? 'secondary' : 'outline'
                    }>
                      {wedding.status}
                    </Badge>
                    {wedding.status === 'PUBLISHED' && activeUntil(wedding) && (
                      <>
                        <p className={`mt-1 max-w-32 whitespace-normal text-xs ${isExpired(wedding) ? 'font-semibold text-amber-800 dark:text-amber-300' : 'text-muted-foreground'}`}>{activeLabel(activeUntil(wedding)!)}</p>
                        <button type="button" onClick={() => setExtending(wedding)} className="text-xs font-semibold text-[#A6720F] hover:underline dark:text-[#E2B21C]">
                          Perpanjang
                        </button>
                      </>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1.5">
                      <PaymentBadge price={wedding.price} paidAt={wedding.paidAt} features={wedding.features} />
                      {dueOf(wedding) > 0 && pendingTransfers[wedding.id] && (
                        <button
                          type="button"
                          onClick={() => setReviewing(wedding)}
                          className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800 hover:bg-sky-200 dark:bg-sky-500/15 dark:text-sky-300"
                        >
                          Cek bukti bayar
                        </button>
                      )}
                      {totalOf(wedding) > 0 && (
                        <button
                          type="button"
                          onClick={() => handlePaid(wedding, dueOf(wedding) > 0)}
                          disabled={payingId === wedding.id}
                          className="text-xs font-semibold text-[#A6720F] hover:underline disabled:opacity-50 dark:text-[#E2B21C]"
                        >
                          {dueOf(wedding) > 0 ? 'Tandai lunas' : 'Batalkan lunas'}
                        </button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild title="Lihat Tamu & RSVP">
                        <Link href={`/admin/invitations/${wedding.id}/guests`}>
                          <Users className="w-4 h-4 text-muted-foreground" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" asChild title="Desain Undangan">
                        <Link href={`/admin/invitations/${wedding.id}/design`}>
                          <Palette className="w-4 h-4 text-muted-foreground" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(wedding)}>
                        <Edit2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(wedding.id)}
                        disabled={deletingId === wedding.id}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredWeddings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    Tidak ada data undangan yang ditemukan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <WeddingModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingWedding(null)
        }}
        wedding={editingWedding}
        resellers={resellers}
        templates={templates}
      />

      {extending && <ExtendDialog wedding={extending} name={coupleName(extending)} onClose={() => setExtending(null)} />}

      {reviewing && pendingTransfers[reviewing.id] && (
        <TransferReviewDialog
          transfer={pendingTransfers[reviewing.id]}
          weddingName={coupleName(reviewing)}
          price={dueOf(reviewing)}
          onClose={() => setReviewing(null)}
        />
      )}
    </div>
  )
}
