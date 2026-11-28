'use server'
/**
 * Server Actions — Registrasi reseller baru
 */
import { ZodError } from 'zod'
import { registerResellerUseCase } from '@/infrastructure/auth/auth.container'
import { AuthError } from '@/core/errors/auth.errors'
import type { RegisterResellerInput } from '@/application/dtos/auth.dto'

interface ActionResult {
  success: boolean
  error?: string
  field?: keyof RegisterResellerInput
}

export async function registerResellerAction(input: RegisterResellerInput): Promise<ActionResult> {
  try {
    await registerResellerUseCase.execute(input)
    return { success: true }
  } catch (err) {
    if (err instanceof ZodError) {
      const issue = err.issues[0]
      return {
        success: false,
        error: issue?.message ?? 'Data tidak valid.',
        field: issue?.path[0] as keyof RegisterResellerInput | undefined,
      }
    }
    if (err instanceof AuthError) {
      return { success: false, error: err.message, field: 'email' }
    }
    // Prisma unique constraint — email sudah dicek, jadi yang bentrok adalah slug
    if ((err as { code?: string })?.code === 'P2002') {
      return { success: false, error: 'Alamat ini sudah dipakai. Pilih alamat lain.', field: 'slug' }
    }
    console.error('[registerResellerAction]', err)
    return { success: false, error: 'Pendaftaran gagal karena gangguan server. Coba lagi beberapa saat lagi.' }
  }
}
