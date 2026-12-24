/**
 * APPLICATION LAYER — Use Case
 * Register Customer: buat akun pelanggan (role MEMBER) di sebuah tenant.
 * - Daftar publik (/register) → tenant AA Printech
 * - Dibuat reseller/admin → tenant yang ditentukan
 */
import type { IAuthRepository } from '@/core/repositories/auth.repository.interface'
import type { IPasswordService } from '@/application/services/password.service.interface'
import type { RegisterCustomerInput } from '@/application/dtos/auth.dto'
import { RegisterCustomerInputSchema } from '@/application/dtos/auth.dto'
import { AuthError, EmailAlreadyTakenError } from '@/core/errors/auth.errors'

export class PlatformTenantMissingError extends AuthError {
  constructor() {
    super(
      'Pendaftaran belum bisa dilakukan karena AA Printech belum menyiapkan akun bisnisnya. Silakan coba lagi nanti.',
      'PLATFORM_TENANT_MISSING',
      503,
    )
    this.name = 'PlatformTenantMissingError'
  }
}

export class RegisterCustomerUseCase {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly passwordService: IPasswordService,
  ) {}

  async execute(input: RegisterCustomerInput, tenantId?: string, emailVerified = false): Promise<{ id: string; tenantId: string }> {
    const validated = RegisterCustomerInputSchema.parse(input)

    const targetTenantId = tenantId ?? (await this.authRepository.findPlatformTenantId())
    if (!targetTenantId) throw new PlatformTenantMissingError()

    if (await this.authRepository.isEmailTaken(validated.email)) {
      throw new EmailAlreadyTakenError()
    }

    const user = await this.authRepository.createUser({
      name: validated.name,
      email: validated.email,
      hashedPassword: await this.passwordService.hash(validated.password),
      role: 'MEMBER',
      tenantId: targetTenantId,
      phone: validated.phone ?? null,
      emailVerified,
    })

    return { id: user.id, tenantId: targetTenantId }
  }
}
