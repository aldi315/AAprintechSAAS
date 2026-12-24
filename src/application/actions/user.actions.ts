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

    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: any) {
    console.error('Error creating user:', error)
    return { success: false, error: error.message || 'Failed to create user' }
  }
}

export async function updateUser(id: string, data: {
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
}) {
  await requireSuperAdmin()
  try {
    const current = await prisma.user.findFirst({ where: { id }, select: { email: true } })
    if (!current) return { success: false, error: 'Pengguna tidak ditemukan.' }
    await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        // Email baru belum terbukti milik pengguna
        ...(current.email.toLowerCase() !== data.email.trim().toLowerCase() ? { emailVerifiedAt: null } : {}),
      }
    })

    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: any) {
    console.error('Error updating user:', error)
    return { success: false, error: error.message || 'Failed to update user' }
  }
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
  revalidatePath('/admin/users')
  return { success: true }
}

export async function deleteUser(id: string) {
  await requireSuperAdmin()
  try {
    const blocked = await prisma.$transaction(async (tx) => {
      const owner = await tx.user.findFirst({ where: { id }, select: { role: true } })
      // Toko yang sudah ditandai terhapus tetap mengunci akun, jadi ikut dihitung
      const tenants = await tx.reseller.findMany({
        where: { ownerId: id, deletedAt: undefined },
        select: { id: true, _count: { select: { weddings: true, customers: true, payments: true, media: true } } },
      })
      if (tenants.length) {
        if (owner?.role === 'SUPER_ADMIN') return 'Akun pemilik AA Printech tidak bisa dihapus.'
        // Menghapus toko ikut menghapus isinya, jadi hanya toko kosong yang boleh
        const sum = (k: keyof (typeof tenants)[number]['_count']) => tenants.reduce((n, t) => n + t._count[k], 0)
        const left = [
          [sum('weddings'), 'undangan'], [sum('customers'), 'pelanggan'], [sum('payments'), 'transaksi'], [sum('media'), 'media'],
        ].filter(([n]) => n).map(([n, label]) => `${n} ${label}`)
        if (left.length) return `Reseller ini masih punya ${left.join(', ')}. Agar datanya tidak hilang, ubah statusnya menjadi Nonaktif di menu Reseller.`
        await tx.reseller.deleteMany({ where: { id: { in: tenants.map((t) => t.id) } } })
      }
      await tx.user.delete({ where: { id } })
      return null
    })
    if (blocked) return { success: false, error: blocked }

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
