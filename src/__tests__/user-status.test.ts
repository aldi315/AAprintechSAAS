/**
 * INTEGRATION TEST — akun nonaktif dan status verifikasi email terhadap database test.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ me: 'admin-uji' }))
vi.hoisted(() => { process.env.NEXTAUTH_SECRET ??= 'uji' })
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({ user: { id: state.me } }) }))
vi.mock('@/lib/mailer', () => ({ mailerConfigured: () => true, sendMail: async () => {} }))
vi.mock('@/lib/email-otp', () => ({ OtpError: class extends Error {}, issueOtp: async () => {}, verifyOtp: async () => {} }))
vi.mock('@/lib/maintenance', () => ({ isMaintenanceMode: async () => false }))

import { setUserDisabled, updateUser } from '@/application/actions/user.actions'
import { getAllUsers } from '@/application/queries/admin.queries'
import { registerVerifyAction } from '@/app/register/_actions/register.actions'
import { requestResetAction, resetPasswordAction } from '@/app/lupa-password/_actions/reset.actions'
import { loginUseCase, registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { resolveGoogleAccount } from '@/infrastructure/auth/google-account'
import { authRepository } from '@/infrastructure/repositories/auth.repository'

const SLUG = `status-${Date.now()}`
const PASSWORD = 'Rahasia123'
const db = getTestPrisma() as any
const mail = (name: string) => `${SLUG}_${name}@status.test`
const find = (name: string) => db.user.findFirst({ where: { email: mail(name) } })
const create = async (name: string) =>
  (await registerCustomerUseCase.execute({ name: 'Uji Status', email: mail(name), password: PASSWORD } as any, tenantId)).id
const login = (name: string) => loginUseCase.execute({ email: mail(name), password: PASSWORD })
const refresh = (token: any) => (authOptions.callbacks!.jwt as any)({ token: { ...token } })
let tenantId: string

beforeAll(async () => {
  tenantId = (await createTestReseller(SLUG)).resellerId
  vi.spyOn(authRepository, 'findPlatformTenantId').mockImplementation(async () => tenantId)
})
afterAll(async () => {
  await db.user.deleteMany({ where: { email: { startsWith: `${SLUG}_`, endsWith: '@status.test' } } })
  await cleanupTestData([SLUG])
})

describe('nonaktifkan pengguna', () => {
  it('login, Google, lupa password, dan sesi berjalan ditolak; aktif lagi pulih', async () => {
    const id = await create('nonaktif')
    const user = await login('nonaktif')
    const token = await (authOptions.callbacks!.jwt as any)({ token: {}, user: { ...user, passwordVersion: (await import('crypto')).createHash('sha256').update((await find('nonaktif')).password).digest('hex').slice(0, 16) } })
    expect((await refresh(token)).revoked).toBeUndefined()

    expect(await setUserDisabled(id, true)).toEqual({ success: true })
    await expect(login('nonaktif')).rejects.toMatchObject({ code: 'ACCOUNT_DISABLED' })
    await expect(loginUseCase.execute({ email: mail('nonaktif'), password: 'Salah12345' })).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' })
    expect((await refresh(token)).revoked).toBe(true)
    expect(await resolveGoogleAccount({ email: mail('nonaktif'), email_verified: true })).toEqual({ error: 'google-akun' })
    expect((await requestResetAction(mail('nonaktif'))).success).toBe(false)

    expect(await setUserDisabled(id, false)).toEqual({ success: true })
    expect((await login('nonaktif')).id).toBe(id)
    expect((await refresh(token)).revoked).toBeUndefined()
  })

  it('akun sendiri dan akun yang tidak ada ditolak', async () => {
    state.me = await create('admin')
    expect((await setUserDisabled(state.me, true)).success).toBe(false)
    expect((await find('admin')).disabledAt).toBeNull()
    expect((await setUserDisabled('tidak-ada', true)).success).toBe(false)
  })
})

describe('verifikasi email', () => {
  it('dibuat admin: belum; lewat kode daftar, reset password, atau Google: sudah', async () => {
    await create('buatan')
    expect((await find('buatan')).emailVerifiedAt).toBeNull()

    expect(await registerVerifyAction({ name: 'Uji Daftar', email: mail('daftar'), phone: '081234567890', password: PASSWORD, code: '123456' } as any)).toEqual({ success: true })
    expect((await find('daftar')).emailVerifiedAt).not.toBeNull()

    expect(await resetPasswordAction({ email: mail('buatan'), code: '123456', password: PASSWORD })).toEqual({ success: true })
    expect((await find('buatan')).emailVerifiedAt).not.toBeNull()

    await create('google')
    await resolveGoogleAccount({ email: mail('google'), email_verified: true })
    await resolveGoogleAccount({ email: mail('googlebaru'), email_verified: true, name: 'Baru' })
    expect((await find('google')).emailVerifiedAt).not.toBeNull()
    expect((await find('googlebaru')).emailVerifiedAt).not.toBeNull()
  })

  it('email diganti admin: kembali belum terverifikasi; ganti nama saja tidak', async () => {
    const u = await find('daftar')
    await updateUser(u.id, { name: 'Nama Baru', email: u.email, role: 'MEMBER' })
    expect((await find('daftar')).emailVerifiedAt).not.toBeNull()
    await updateUser(u.id, { name: 'Nama Baru', email: mail('pindah'), role: 'MEMBER' })
    expect((await find('pindah')).emailVerifiedAt).toBeNull()
  })

  it('daftar pengguna untuk browser tidak memuat hash password', async () => {
    const users = await getAllUsers()
    expect(users.length).toBeGreaterThan(0)
    expect(users.some((u: object) => 'password' in u)).toBe(false)
  })
})
