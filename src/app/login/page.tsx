import { connection } from 'next/server'
import { googleLoginEnabled } from '@/infrastructure/auth/google-account'
import { LoginView } from './LoginView'

export default async function LoginPage() {
  // Key Google dibaca saat server berjalan, bukan saat build
  await connection()
  return <LoginView google={googleLoginEnabled()} />
}
