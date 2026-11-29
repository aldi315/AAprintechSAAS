'use server'
/**
 * Server Actions — Pendaftaran pelanggan (publik) → pelanggan AA Printech
 */
import { ZodError } from 'zod'
import { registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
import { AuthError } from '@/core/errors/auth.errors'
import type { RegisterCustomerInput } from '@/application/dtos/auth.dto'

interface ActionResult {
  success: boolean
  error?: string
  field?: keyof RegisterCustomerInput
}

export async function registerCustomerAction(input: RegisterCustomerInput): Promise<ActionResult> {
  try {
    await registerCustomerUseCase.execute(input)
    return { success: true }
  } catch (err) {
    if (err instanceof ZodError) {
      const issue = err.issues[0]
      return {
        success: false,
        error: issue?.message ?? 'Data tidak valid.',
        field: issue?.path[0] as keyof RegisterCustomerInput | undefined,
      }
    }
    if (err instanceof AuthError) {
      return { success: false, error: err.message, field: err.code === 'EMAIL_TAKEN' ? 'email' : undefined }
    }
    console.error('[registerCustomerAction]', err)
    return { success: false, error: 'Pendaftaran gagal karena gangguan server. Coba lagi beberapa saat lagi.' }
  }
}
