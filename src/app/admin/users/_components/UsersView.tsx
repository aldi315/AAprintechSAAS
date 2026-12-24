'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Plus, Search, Edit2, Trash2, Shield, User as UserIcon, BadgeCheck, MailWarning, UserCheck, UserX } from 'lucide-react'
import { UserModal } from './UserModal'
import { deleteUser, setUserDisabled } from '@/application/actions/user.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  RESELLER: 'Reseller',
  MEMBER: 'User',
}

export function UsersView({ currentUserId, users, resellerTenants }: { currentUserId: string; users: any[]; resellerTenants: { id: string; businessName: string }[] }) {
  const { showAlert } = useAlert()
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleEdit = (user: any) => {
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleDelete = (id: string, name: string) => {
    const business = users.find((u) => u.id === id)?.ownedResellers?.[0]?.businessName
    showAlert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus pengguna "${name}"${business ? ` beserta toko "${business}"` : ''}? Tindakan ini tidak bisa dibatalkan.`,
      'confirm',
      async () => {
        const res = await deleteUser(id)
        if (res.success) {
          showAlert('Berhasil', 'Pengguna dihapus', 'success')
        } else {
          showAlert('Gagal', res.error, 'error')
        }
      }
    )
  }

  const handleToggle = (user: any) => {
    const disable = !user.disabledAt
    const effect = user.role === 'RESELLER'
      ? 'Tokonya tetap tampil; untuk mengunci toko, ubah statusnya di menu Reseller.'
      : user.role === 'MEMBER' ? 'Undangannya yang sudah terbit tetap bisa dibuka tamu.' : ''
    showAlert(
      disable ? 'Nonaktifkan pengguna?' : 'Aktifkan pengguna?',
      disable
        ? `"${user.name}" langsung keluar dan tidak bisa login sampai diaktifkan lagi. ${effect}`
        : `"${user.name}" bisa login lagi seperti biasa.`,
      'confirm',
      async () => {
        const res = await setUserDisabled(user.id, disable).catch(() => ({ success: false, error: 'Terjadi kesalahan.' }))
        if (res.success) showAlert('Berhasil', disable ? 'Pengguna dinonaktifkan' : 'Pengguna diaktifkan', 'success')
        else showAlert('Gagal', ('error' in res && res.error) || 'Terjadi kesalahan.', 'error')
      }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kelola Pengguna</h1>
          <p className="text-muted-foreground mt-1 text-sm">Kelola data pengguna (Admin & Tenant) di dalam sistem</p>
        </div>
        <Button
          onClick={() => {
            setEditingUser(null)
            setIsModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Tambah Pengguna
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Cari nama atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pengguna</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Bisnis / Milik</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-sm text-muted-foreground">{user.email}</span>
                        <Link href={`/admin/activity?user=${user.id}`} className="w-fit text-xs font-medium underline underline-offset-4 hover:text-primary">Lihat aktivitas</Link>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'SUPER_ADMIN' ? 'default' : 'secondary'} className="gap-1.5">
                      {user.role === 'SUPER_ADMIN' ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                      {ROLE_LABELS[user.role] ?? user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.role === 'SUPER_ADMIN'
                      ? 'AA Printech'
                      : user.role === 'RESELLER'
                        ? (user.ownedResellers?.[0]?.businessName ?? <span className="text-destructive">Belum punya toko, klik Edit</span>)
                        : `${user.tenant?.businessName ?? '-'} (${user._count?.customerWeddings ?? 0} undangan)`}
                  </TableCell>
                  <TableCell>
                    {user.emailVerifiedAt ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400" title={`Sejak ${new Date(user.emailVerifiedAt).toLocaleDateString('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' })}`}>
                        <BadgeCheck className="w-4 h-4" /> Terverifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-sm text-amber-700 dark:text-amber-400" title="Belum dibuktikan lewat kode email atau login Google">
                        <MailWarning className="w-4 h-4" /> Belum terverifikasi
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.disabledAt ? 'destructive' : 'secondary'}>{user.disabledAt ? 'Nonaktif' : 'Aktif'}</Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {user.id !== currentUserId && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title={user.disabledAt ? 'Aktifkan pengguna' : 'Nonaktifkan pengguna'}
                        aria-label={`${user.disabledAt ? 'Aktifkan' : 'Nonaktifkan'} ${user.name}`}
                        onClick={() => handleToggle(user)}
                      >
                        {user.disabledAt ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" title="Edit pengguna" onClick={() => handleEdit(user)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="Hapus pengguna"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10" 
                      onClick={() => handleDelete(user.id, user.name)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Tidak ada data pengguna yang ditemukan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <UserModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingUser(null)
        }}
        user={editingUser}
        resellerTenants={resellerTenants}
      />
    </div>
  )
}
