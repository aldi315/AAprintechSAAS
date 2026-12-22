/**
 * APPLICATION LAYER — DTOs
 * Data Transfer Objects untuk input/output use cases.
 */
import { isReservedSlug } from '@/lib/reseller-store'
import { normalizeWhatsapp } from '@/lib/phone'
import { z } from 'zod'

// --- Login ---
export const LoginInputSchema = z.object({
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
})
export type LoginInput = z.infer<typeof LoginInputSchema>

export const PasswordSchema = z
  .string()
  .min(8, 'Password minimal 8 karakter.')
  .regex(/[A-Z]/, 'Password harus memiliki minimal 1 huruf kapital.')
  .regex(/[0-9]/, 'Password harus memiliki minimal 1 angka.')

// --- Register Customer (pelanggan, role MEMBER) ---
export const RegisterCustomerInputSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
  password: PasswordSchema,
  /** Nomor WhatsApp (opsional di skema; wajib di form Tambah pelanggan) — disimpan sebagai 62xxxxxxxxxx */
  phone: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? normalizeWhatsapp(v) || null : undefined))
    .refine((v) => v !== null, 'Nomor WhatsApp tidak valid. Contoh: 081234567890'),
})
export type RegisterCustomerInput = z.input<typeof RegisterCustomerInputSchema>

// --- Register Reseller ---
export const RegisterResellerInputSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().email('Format email tidak valid.'),
  password: PasswordSchema,
  businessName: z.string().min(2, 'Nama bisnis minimal 2 karakter.'),
  slug: z
    .string()
    .min(3, 'Slug minimal 3 karakter.')
    .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung.')
    // Slug menjadi alamat toko domain.com/<slug>, jadi tidak boleh bentrok dengan halaman aplikasi
    .refine((s) => !isReservedSlug(s), 'Slug ini dipakai sistem. Pilih slug lain.'),
})
export type RegisterResellerInput = z.infer<typeof RegisterResellerInputSchema>

// --- Output ---
export interface AuthOutput {
  id: string
  name: string
  email: string
  role: string
  resellerId: string | null
  resellerSlug: string | null
}
