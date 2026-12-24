import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { StatusScreen } from '@/presentation/components/StatusScreen'
import { LogoutButton } from '@/app/billing/LogoutButton'

export const metadata = {
  title: 'Akun belum siap | AA Printech',
}

/**
 * Tujuan redirect requireReseller() bila akun belum punya ruang kerja (tenant).
 */
export default async function OnboardingPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login?expired=1')
  if (session.user.role === 'SUPER_ADMIN') redirect('/admin')
  if (session.user.resellerId) redirect('/dashboard')

  return (
    <StatusScreen
      title="Akun Anda belum siap dipakai"
      description="Akun ini belum terhubung ke ruang kerja undangan. Hubungi admin AA Printech agar ruang kerja Anda dibuatkan, lalu muat ulang halaman ini."
      primary={{ href: '/', label: 'Kembali ke beranda' }}
      extra={<LogoutButton />}
    />
  )
}
