/**
 * CORE LAYER — Repository Interface (Contract)
 * Mendefinisikan kontrak untuk auth repository.
 * Infrastructure layer wajib mengimplementasikan interface ini.
 */
import type { AuthUser, UserEntity } from '@/core/entities/user.entity'

export interface IAuthRepository {
  /**
   * Cari user berdasarkan email.
   * Digunakan saat login untuk validasi credentials.
   */
  findByEmail(email: string): Promise<UserEntity | null>

  /**
   * Cari user berdasarkan ID.
   * Digunakan untuk refresh session.
   */
  findById(id: string): Promise<UserEntity | null>

  /**
   * Buat user baru (register tenant).
   */
  createUser(data: {
    name: string
    email: string
    hashedPassword: string
    role?: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
    /** Nomor WhatsApp, format 62xxxxxxxxxx */
    phone?: string | null
    /** Untuk pelanggan: tenant pemiliknya */
    tenantId?: string | null
    /** Email sudah terbukti milik pendaftar */
    emailVerified?: boolean
  }): Promise<UserEntity>

  /**
   * Tenant AA Printech (milik Super Admin), tempat pendaftar publik bergabung.
   */
  findPlatformTenantId(): Promise<string | null>

  /**
   * Cek apakah email sudah terdaftar.
   */
  isEmailTaken(email: string): Promise<boolean>

  /**
   * Buat User + Reseller dalam satu atomic transaction.
   * Encapsulate Prisma $transaction di infrastructure layer,
   * sehingga use case tetap bersih tanpa import Prisma.
   */
  createUserWithReseller(data: {
    name: string
    email: string
    hashedPassword: string
    businessName: string
    slug: string
    role?: 'RESELLER' | 'MEMBER'
    /** Reseller: Aktif atau Nonaktif (tanpa trial) */
    subscriptionStatus?: 'ACTIVE' | 'INACTIVE'
  }): Promise<{ userId: string; resellerId: string; resellerSlug: string }>

  /**
   * Ambil AuthUser lengkap dengan tenant info.
   * Digunakan untuk populate session JWT.
   */
  getAuthUser(userId: string): Promise<AuthUser | null>
}
