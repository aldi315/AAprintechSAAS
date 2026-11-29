/**
 * INFRASTRUCTURE LAYER — Dependency Container (Factory)
 * Menyatukan semua dependency injections untuk auth module.
 * Import dari sini, bukan langsung dari masing-masing file.
 */
import { LoginUseCase } from '@/application/use-cases/login.use-case'
import { RegisterResellerUseCase } from '@/application/use-cases/register-reseller.use-case'
import { RegisterCustomerUseCase } from '@/application/use-cases/register-customer.use-case'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { passwordService } from '@/infrastructure/auth/password.service'

// Singleton use cases — aman untuk Server Components & Server Actions
export const loginUseCase = new LoginUseCase(authRepository, passwordService)
export const registerResellerUseCase = new RegisterResellerUseCase(authRepository, passwordService)
export const registerCustomerUseCase = new RegisterCustomerUseCase(authRepository, passwordService)
