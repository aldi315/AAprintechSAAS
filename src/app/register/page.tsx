import { connection } from 'next/server'
import { googleLoginEnabled } from '@/infrastructure/auth/google-account'
import { RegisterView } from './RegisterView'

export default async function RegisterPage() {
  // Key Google dibaca saat server berjalan, bukan saat build
  await connection()
  return <RegisterView google={googleLoginEnabled()} />
}
