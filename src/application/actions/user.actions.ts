'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { ZodError } from 'zod'
import { requireSuperAdmin } from '@/lib/session'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { passwordService } from '@/infrastructure/auth/password.service'
import { RegisterResellerInputSchema } from '@/application/dtos/auth.dto'
import { newTrialEndsAt } from '@/core/entities/subscription.entity'
import { registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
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
  initialStatus: 'TRIAL' | 'ACTIVE'
}) {
  await requireSuperAdmin()
  try {
    const validated = RegisterResellerInputSchema.parse(data)
    if (await authRepository.isEmailTaken(validated.email)) {
      return { success: false, error: 'Email sudah terdaftar. Gunakan email lain.' }
    }

    const { resellerId } = await authRepository.createUserWithReseller({
      name: validated.name,
      email: validated.email,
      hashedPassword: await passwordService.hash(validated.password),
      businessName: validated.businessName,
      slug: validated.slug,
      role: 'RESELLER',
      trialEndsAt: data.initialStatus === 'TRIAL' ? newTrialEndsAt() : null,
    })

    if (data.initialStatus === 'ACTIVE') {
      await (prisma as any).reseller.update({
        where: { id: resellerId },
        data: { subscriptionStatus: 'ACTIVE' },
      })
    }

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
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        role: data.role
      }
    })
    
    revalidatePath('/admin/users')
    return { success: true, data: user }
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
    const user = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        role: data.role
      }
    })
    
    revalidatePath('/admin/users')
    return { success: true, data: user }
  } catch (error: any) {
    console.error('Error updating user:', error)
    return { success: false, error: error.message || 'Failed to update user' }
  }
}

export async function deleteUser(id: string) {
  await requireSuperAdmin()
  try {
    await prisma.user.delete({
      where: { id }
    })
    
    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting user:', error)
    if (error.code === 'P2003') {
      return { success: false, error: 'Gagal menghapus: User ini memiliki Reseller yang masih aktif.' }
    }
    return { success: false, error: error.message || 'Failed to delete user' }
  }
}
