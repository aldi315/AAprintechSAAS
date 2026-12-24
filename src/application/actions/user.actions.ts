'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { ZodError } from 'zod'
import { requireSuperAdmin } from '@/lib/session'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { passwordService } from '@/infrastructure/auth/password.service'
import { RegisterResellerInputSchema } from '@/application/dtos/auth.dto'
import { registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
import { forgetAccount } from '@/infrastructure/auth/authOptions'
import { AuthError } from '@/core/errors/auth.errors'
import { logActivity } from '@/lib/activity'

/**
 * Buat akun pelanggan (role User/MEMBER). Tanpa tenantId → pelanggan AA Printech,
 * dengan tenantId → pelanggan reseller tersebut.
 */
export async function createCustomerAccount(data: {
  name: string
  email: string
  password: string
  tenantId?: string
}) {
  await requireSuperAdmin()
  try {
    await registerCustomerUseCase.execute(
      { name: data.name, email: data.email, password: data.password },
      data.tenantId || undefined,
    )
    await logActivity('user.created', `Pelanggan ${data.name} (${data.email})`)
    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: any) {
    if (error instanceof ZodError) return { success: false, error: error.issues[0]?.message ?? 'Data tidak valid.' }
    if (error instanceof AuthError) return { success: false, error: error.message }
    console.error('Error creating customer account:', error)
    return { success: false, error: 'Gagal membuat akun karena gangguan server.' }
  }
}

/**
 * Buat akun reseller beserta tenant-nya. Reseller hanya bisa dibuat Super Admin.
 */
export async function createResellerAccount(data: {
  name: string
  email: string
  password: string
  businessName: string
  slug: string
  initialStatus: 'ACTIVE' | 'INACTIVE'
}) {
  await requireSuperAdmin()
  try {
    const validated = RegisterResellerInputSchema.parse(data)
    if (await authRepository.isEmailTaken(validated.email)) {
      return { success: false, error: 'Email sudah terdaftar. Gunakan email lain.' }
    }

    await authRepository.createUserWithReseller({
      name: validated.name,
      email: validated.email,
      hashedPassword: await passwordService.hash(validated.password),
      businessName: validated.businessName,
      slug: validated.slug,
      role: 'RESELLER',
      subscriptionStatus: data.initialStatus === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    })
    await logActivity('user.created', `Reseller ${validated.name} (${validated.email})`)

    revalidatePath('/admin/users')
    revalidatePath('/admin/resellers')
    return { success: true }
  } catch (error: any) {
    if (error instanceof ZodError) {
      return { success: false, error: error.issues[0]?.message ?? 'Data tidak valid.' }
    }
    if (error?.code === 'P2002') {
      return { success: false, error: 'Alamat undangan sudah dipakai. Pilih alamat lain.' }
    }
    console.error('Error creating user account:', error)
    return { success: false, error: 'Gagal membuat akun karena gangguan server.' }
  }
}

export async function createUser(data: {
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
}) {
  await requireSuperAdmin()
  try {
    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        role: data.role
      }
    })
    await logActivity('user.created', `${ROLE_NAMES[data.role]} ${data.name} (${data.email})`)

    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: any) {
    console.error('Error creating user:', error)
    return { success: false, error: error.message || 'Failed to create user' }
  }
}

const ROLE_NAMES = { SUPER_ADMIN: 'Admin', RESELLER: 'Reseller', MEMBER: 'Pelanggan' }

const StoreSchema = RegisterResellerInputSchema.pick({ businessName: true, slug: true })

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]

/** Ganti role beserta ruang kerjanya. Mengembalikan pesan bila tidak boleh. */
async function changeRole(
  tx: Tx,
  user: { id: string; role: string },
  role: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER',
  store: { businessName?: string; slug?: string },
): Promise<string | null> {
  const stores = await tx.reseller.findMany({
    where: { ownerId: user.id },
    select: { id: true, _count: { select: { weddings: true, customers: true, payments: true, media: true, commissions: true, payouts: true } } },
  })

  if (role === 'RESELLER') {
    if (user.role === 'SUPER_ADMIN' && stores.length) return 'Role pemilik AA Printech tidak bisa diubah.'
    if (!stores.length) {
      const { businessName, slug } = StoreSchema.parse({ businessName: store.businessName?.trim() ?? '', slug: store.slug?.trim() ?? '' })
      // deletedAt: undefined → alamat toko yang sudah dihapus juga masih terpakai
      if (await tx.reseller.findFirst({ where: { slug, deletedAt: undefined }, select: { id: true } })) {
        return 'Alamat toko sudah dipakai. Pilih alamat lain.'
      }
      const { id: resellerId } = await tx.reseller.create({
        data: { businessName, slug, ownerId: user.id, subscriptionStatus: 'ACTIVE' },
        select: { id: true },
      })
      // Undangan yang dibuatnya sebagai pelanggan ikut pindah, supaya tetap bisa dikelola
      const weddings = await tx.wedding.findMany({ where: { customerId: user.id, deletedAt: undefined }, select: { id: true } })
      for (const { id } of weddings) {
        // Belum lunas: ia kini reseller sendiri, jadi komisi reseller lamanya dilepas dari harganya
        await tx.$executeRaw`UPDATE "Wedding" SET "price" = "price" - "commission", "commission" = 0 WHERE "id" = ${id} AND "paidAt" IS NULL`
        await tx.$executeRaw`UPDATE "WeddingFeature" SET "price" = "price" - "price" * "resellerPercent" / 100, "resellerPercent" = 0,
          "paidAt" = CASE WHEN "resellerPercent" = 100 THEN CURRENT_TIMESTAMP END WHERE "weddingId" = ${id} AND "paidAt" IS NULL`
        await tx.payment.updateMany({ where: { payload: { path: ['weddingId'], equals: id } }, data: { resellerId } })
      }
      await tx.wedding.updateMany({ where: { customerId: user.id }, data: { resellerId, customerId: null } })
      await tx.media.updateMany({ where: { customerId: user.id }, data: { resellerId, customerId: null } })
    }
    await tx.user.update({ where: { id: user.id }, data: { role, tenantId: null } })
    return null
  }

  if (stores.length) {
    if (user.role === 'SUPER_ADMIN') return 'Role pemilik AA Printech tidak bisa diubah.'
    if (stores.some((s) => Object.values(s._count).some(Boolean))) {
      return 'Reseller ini masih punya undangan, pelanggan, transaksi, media, atau catatan komisi, jadi role-nya tidak bisa diubah. Nonaktifkan tokonya di menu Reseller.'
    }
    await tx.reseller.deleteMany({ where: { id: { in: stores.map((s) => s.id) } } })
  }
  const tenantId = role === 'MEMBER' ? await authRepository.findPlatformTenantId() : null
  if (role === 'MEMBER' && !tenantId) return 'AA Printech belum punya profil bisnis. Buat dulu di Pengaturan.'
  await tx.user.update({ where: { id: user.id }, data: { role, tenantId } })
  return null
}

export async function updateUser(id: string, data: {
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
  /** Wajib bila pengguna menjadi reseller dan belum punya toko */
  businessName?: string
  slug?: string
}) {
  const session = await requireSuperAdmin()
  let roleChange = ''
  try {
    const blocked = await prisma.$transaction(async (tx) => {
      const current = await tx.user.findFirst({
        where: { id },
        select: { id: true, email: true, role: true, ownedResellers: { where: { deletedAt: null }, select: { id: true }, take: 1 } },
      })
      if (!current) return 'Pengguna tidak ditemukan.'
      if (current.role !== data.role && id === session.user.id) return 'Anda tidak bisa mengubah role akun sendiri.'

      // Reseller tanpa toko (akibat ganti role versi lama) ikut diperbaiki di sini
      if (current.role !== data.role || (data.role === 'RESELLER' && !current.ownedResellers.length)) {
        const reason = await changeRole(tx, current, data.role, data)
        if (reason) return reason
        if (current.role !== data.role) roleChange = ` · ${ROLE_NAMES[current.role]} menjadi ${ROLE_NAMES[data.role]}`
      }
      await tx.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
          // Email baru belum terbukti milik pengguna
          ...(current.email.toLowerCase() !== data.email.trim().toLowerCase() ? { emailVerifiedAt: null } : {}),
        },
      })
      return null
    })
    if (blocked) return { success: false, error: blocked }
  } catch (error: any) {
    if (error instanceof ZodError) return { success: false, error: error.issues[0]?.message ?? 'Data tidak valid.' }
    if (error?.code === 'P2002') return { success: false, error: 'Email atau alamat toko sudah dipakai.' }
    console.error('Error updating user:', error)
    return { success: false, error: 'Pengguna gagal diperbarui karena gangguan server.' }
  }
  forgetAccount(id)
  await logActivity('user.updated', `${data.name} (${data.email})${roleChange}`)
  revalidatePath('/admin/users')
  revalidatePath('/admin/resellers')
  return { success: true }
}

/** Nonaktif: tidak bisa login dan sesi yang sedang terbuka berakhir. Datanya tetap utuh. */
export async function setUserDisabled(id: string, disabled: boolean) {
  const session = await requireSuperAdmin()
  if (id === session.user.id) return { success: false, error: 'Anda tidak bisa menonaktifkan akun sendiri.' }
  try {
    const { count } = await prisma.user.updateMany({
      where: { id, deletedAt: null },
      data: { disabledAt: disabled ? new Date() : null },
    })
    if (!count) return { success: false, error: 'Pengguna tidak ditemukan.' }
  } catch (error) {
    console.error('Error changing user status:', error)
    return { success: false, error: 'Status gagal diubah karena gangguan server.' }
  }
  forgetAccount(id)
  const user = await prisma.user.findUnique({ where: { id }, select: { name: true, email: true } })
  await logActivity(disabled ? 'user.disabled' : 'user.enabled', user ? `${user.name} (${user.email})` : '')
  revalidatePath('/admin/users')
  return { success: true }
}

export async function deleteUser(id: string) {
  await requireSuperAdmin()
  let deleted = ''
  try {
    const blocked = await prisma.$transaction(async (tx) => {
      const owner = await tx.user.findFirst({ where: { id }, select: { role: true, name: true, email: true } })
      deleted = owner ? `${owner.name} (${owner.email})` : ''
      // Toko yang sudah ditandai terhapus tetap mengunci akun, jadi ikut dihitung
      const tenants = await tx.reseller.findMany({
        where: { ownerId: id, deletedAt: undefined },
        select: { id: true, _count: { select: { weddings: true, customers: true, payments: true, media: true, commissions: true, payouts: true } } },
      })
      if (tenants.length) {
        if (owner?.role === 'SUPER_ADMIN') return 'Akun pemilik AA Printech tidak bisa dihapus.'
        // Menghapus toko ikut menghapus isinya, jadi hanya toko kosong yang boleh
        const sum = (k: keyof (typeof tenants)[number]['_count']) => tenants.reduce((n, t) => n + t._count[k], 0)
        const left = [
          [sum('weddings'), 'undangan'], [sum('customers'), 'pelanggan'], [sum('payments'), 'transaksi'], [sum('media'), 'media'], [sum('commissions'), 'catatan komisi'], [sum('payouts'), 'pencairan'],
        ].filter(([n]) => n).map(([n, label]) => `${n} ${label}`)
        if (left.length) return `Reseller ini masih punya ${left.join(', ')}. Agar datanya tidak hilang, ubah statusnya menjadi Nonaktif di menu Reseller.`
        await tx.reseller.deleteMany({ where: { id: { in: tenants.map((t) => t.id) } } })
      }
      await tx.user.delete({ where: { id } })
      return null
    })
    if (blocked) return { success: false, error: blocked }
    await logActivity('user.deleted', deleted)

    revalidatePath('/admin/users')
    revalidatePath('/admin/resellers')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting user:', error)
    if (error.code === 'P2003') {
      return { success: false, error: 'Pengguna ini masih terhubung dengan data lain. Muat ulang halaman, lalu coba lagi.' }
    }
    return { success: false, error: error.message || 'Failed to delete user' }
  }
}
