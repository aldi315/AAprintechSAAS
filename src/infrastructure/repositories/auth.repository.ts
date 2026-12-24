/**
 * INFRASTRUCTURE LAYER — Repository Implementation
 * Implementasi IAuthRepository menggunakan Prisma ORM.
 */
import { prisma } from '@/lib/prisma'
import type { IAuthRepository } from '@/core/repositories/auth.repository.interface'
import type { AuthUser, UserEntity } from '@/core/entities/user.entity'

export class PrismaAuthRepository implements IAuthRepository {
  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await prisma.user.findFirst({
      where: { email },
    })
    return user as UserEntity | null
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await prisma.user.findFirst({
      where: { id },
    })
    return user as UserEntity | null
  }

  async createUser(data: {
    name: string
    email: string
    hashedPassword: string
    role?: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
    /** Nomor WhatsApp, format 62xxxxxxxxxx */
    phone?: string | null
    tenantId?: string | null
    emailVerified?: boolean
  }): Promise<UserEntity> {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.hashedPassword,
        role: data.role ?? 'RESELLER',
        tenantId: data.tenantId ?? null,
        phone: data.phone ?? null,
        emailVerifiedAt: data.emailVerified ? new Date() : null,
      },
    })
    return user as UserEntity
  }

  async findPlatformTenantId(): Promise<string | null> {
    const tenant = await prisma.reseller.findFirst({
      where: { deletedAt: null, owner: { role: 'SUPER_ADMIN' } },
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    })
    return tenant?.id ?? null
  }

  async isEmailTaken(email: string): Promise<boolean> {
    const user = await prisma.user.findFirst({
      where: { email },
    })
    return !!user
  }

  async createUserWithReseller(data: {
    name: string
    email: string
    hashedPassword: string
    businessName: string
    slug: string
    role?: 'RESELLER' | 'MEMBER'
    /** Reseller: Aktif atau Nonaktif (tanpa trial) */
    subscriptionStatus?: 'ACTIVE' | 'INACTIVE'
  }): Promise<{ userId: string; resellerId: string; resellerSlug: string }> {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: data.hashedPassword,
          role: data.role ?? 'RESELLER',
        },
      })

      const reseller = await (tx as any).reseller.create({
        data: {
          businessName: data.businessName,
          slug: data.slug,
          ownerId: user.id,
          subscriptionStatus: data.subscriptionStatus ?? 'ACTIVE',
        },
      })

      return { user, reseller }
    })

    return {
      userId: result.user.id,
      resellerId: result.reseller.id,
      resellerSlug: result.reseller.slug,
    }
  }

  async getAuthUser(userId: string): Promise<AuthUser | null> {
    const user = await prisma.user.findFirst({
      where: { id: userId },
      include: {
        // Ambil reseller pertama yang dimiliki user (untuk populate session)
        ownedResellers: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'asc' },
          take: 1,
          select: { id: true, slug: true },
        },
        // Pelanggan tidak memiliki tenant, tapi menjadi bagian dari tenant AA Printech / reseller
        tenant: { select: { id: true, slug: true } },
      },
    })

    if (!user) return null

    const firstReseller = user.role === 'MEMBER' ? user.tenant : (user.ownedResellers[0] ?? null)

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as AuthUser['role'],
      resellerId: firstReseller?.id ?? null,
      resellerSlug: firstReseller?.slug ?? null,
    }
  }
}

// Singleton instance
export const authRepository = new PrismaAuthRepository()
