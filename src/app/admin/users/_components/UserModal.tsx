'use client'

import { useState, useEffect } from 'react'
import { createCustomerAccount, createResellerAccount, createUser, updateUser } from '@/application/actions/user.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { slugify } from '@/presentation/components/landing/InvitationPreview'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Role = 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'

interface UserModalProps {
  isOpen: boolean
  onClose: () => void
  user?: any
  resellerTenants: { id: string; businessName: string }[]
}

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'
const PLATFORM = 'platform'

const ROLE_ITEMS = { MEMBER: 'User (pelanggan)', RESELLER: 'Reseller', SUPER_ADMIN: 'Super Admin' }
const STATUS_ITEMS = { TRIAL: 'Trial 1 hari', ACTIVE: 'Langsung aktif' }

const emptyForm = {
  name: '',
  email: '',
  role: 'MEMBER' as Role,
  password: '',
  owner: PLATFORM,
  businessName: '',
  slug: '',
  initialStatus: 'ACTIVE' as 'TRIAL' | 'ACTIVE',
}

export function UserModal({ isOpen, onClose, user, resellerTenants }: UserModalProps) {
  const { showAlert } = useAlert()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [slugEdited, setSlugEdited] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({ ...emptyForm, name: user.name, email: user.email, role: user.role })
    } else {
      setFormData(emptyForm)
    }
    setSlugEdited(false)
  }, [user, isOpen])

  if (!isOpen) return null

  const isNew = !user
  const newCustomer = isNew && formData.role === 'MEMBER'
  const newReseller = isNew && formData.role === 'RESELLER'

  const ownerItems: Record<string, string> = { [PLATFORM]: 'AA Printech' }
  resellerTenants.forEach((t) => { ownerItems[t.id] = t.businessName })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { name, email, role, password } = formData
      if (user) {
        const res = await updateUser(user.id, { name, email, role })
        if (!res.success) throw new Error(res.error)
        showAlert('Berhasil', 'Pengguna berhasil diperbarui', 'success')
      } else if (newCustomer) {
        const res = await createCustomerAccount({
          name,
          email,
          password,
          tenantId: formData.owner === PLATFORM ? undefined : formData.owner,
        })
        if (!res.success) throw new Error(res.error)
        showAlert('Berhasil', 'Akun pelanggan dibuat dan bisa langsung login', 'success')
      } else if (newReseller) {
        const res = await createResellerAccount({
          name,
          email,
          password,
          businessName: formData.businessName,
          slug: formData.slug,
          initialStatus: formData.initialStatus,
        })
        if (!res.success) throw new Error(res.error)
        showAlert('Berhasil', 'Akun reseller dibuat dan bisa langsung login', 'success')
      } else {
        const res = await createUser({ name, email, role })
        if (!res.success) throw new Error(res.error)
        showAlert('Berhasil', 'Pengguna berhasil dibuat', 'success')
      }
      onClose()
    } catch (error: any) {
      showAlert('Gagal', error.message || 'Terjadi kesalahan', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? 'Edit Pengguna' : 'Tambah Pengguna'}</DialogTitle>
        </DialogHeader>

        <form id="user-form" onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label htmlFor="user-role" className="text-sm font-medium">Peran (Role)</label>
            <Select
              items={ROLE_ITEMS}
              value={formData.role}
              onValueChange={(value: any) => setFormData({ ...formData, role: value })}
            >
              <SelectTrigger id="user-role">
                <SelectValue placeholder="Pilih Peran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MEMBER">User (pelanggan)</SelectItem>
                <SelectItem value="RESELLER">Reseller</SelectItem>
                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="user-name" className="text-sm font-medium">Nama Lengkap</label>
            <Input
              id="user-name"
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="user-email" className="text-sm font-medium">Email</label>
            <Input
              id="user-email"
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {(newCustomer || newReseller) && (
            <div className="space-y-2">
              <label htmlFor="user-password" className="text-sm font-medium">Password</label>
              <Input
                id="user-password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                aria-describedby="user-password-hint"
              />
              <p id="user-password-hint" className="text-xs text-muted-foreground">
                Minimal 8 karakter, dengan 1 huruf kapital dan 1 angka.
              </p>
            </div>
          )}

          {newCustomer && (
            <div className="space-y-2">
              <label htmlFor="user-owner" className="text-sm font-medium">Pelanggan milik</label>
              <Select
                items={ownerItems}
                value={formData.owner}
                onValueChange={(value: any) => setFormData({ ...formData, owner: value })}
              >
                <SelectTrigger id="user-owner">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ownerItems).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Pelanggan AA Printech membayar harga publik. Pelanggan reseller dikelola dan ditagih oleh resellernya.
              </p>
            </div>
          )}

          {newReseller && (
            <>
              <div className="space-y-2">
                <label htmlFor="user-business" className="text-sm font-medium">Nama Bisnis Reseller</label>
                <Input
                  id="user-business"
                  required
                  value={formData.businessName}
                  onChange={e => {
                    const businessName = e.target.value
                    setFormData({ ...formData, businessName, slug: slugEdited ? formData.slug : slugify(businessName) })
                  }}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="user-slug" className="text-sm font-medium">Subdomain Reseller</label>
                <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring/30">
                  <input
                    id="user-slug"
                    required
                    value={formData.slug}
                    onChange={e => {
                      setSlugEdited(true)
                      setFormData({ ...formData, slug: e.target.value.toLowerCase() })
                    }}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                  />
                  <span className="shrink-0 pr-3 text-xs text-muted-foreground">.{ROOT_DOMAIN}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="user-status" className="text-sm font-medium">Status Awal</label>
                <Select
                  items={STATUS_ITEMS}
                  value={formData.initialStatus}
                  onValueChange={(value: any) => setFormData({ ...formData, initialStatus: value })}
                >
                  <SelectTrigger id="user-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Langsung aktif</SelectItem>
                    <SelectItem value="TRIAL">Trial 1 hari</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="user-form" disabled={isLoading}>
            {isLoading ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
