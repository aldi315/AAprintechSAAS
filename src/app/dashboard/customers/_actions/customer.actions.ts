'use server'
/**
 * Server Actions — Reseller membuat akun pelanggannya
 */
import { ZodError } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireTenantManager } from '@/lib/reseller-guard'
import { registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
import { AuthError } from '@/core/errors/auth.errors'
import type { RegisterCustomerInput } from '@/application/dtos/auth.dto'
import { logActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

export async function createCustomerAction(input: RegisterCustomerInput): Promise<ActionResult> {
  const ctx = await requireTenantManager()
  // Reseller wajib mencatat nomor WhatsApp pelanggannya
  if (!input.phone?.trim()) return { success: false, error: 'Nomor WhatsApp wajib diisi.' }
  try {
    await registerCustomerUseCase.execute(input, ctx.resellerId)
    await logActivity('user.created', `Pelanggan ${input.name}`)
    revalidatePath('/dashboard/customers')
    return { success: true }
  } catch (err) {
    if (err instanceof ZodError) return { success: false, error: err.issues[0]?.message ?? 'Data tidak valid.' }
    if (err instanceof AuthError) return { success: false, error: err.message }
    console.error('[createCustomerAction]', err)
    return { success: false, error: 'Pelanggan gagal ditambahkan karena gangguan server.' }
  }
}
