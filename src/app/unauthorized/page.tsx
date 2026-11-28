import { StatusScreen } from '@/presentation/components/StatusScreen'

export const metadata = {
  title: 'Akses ditolak | AA Printech',
}

export default function UnauthorizedPage() {
  return (
    <StatusScreen
      code="403"
      title="Akses ditolak"
      description="Akun Anda tidak punya izin untuk membuka halaman ini. Kembali ke dashboard Anda, atau masuk dengan akun lain."
      primary={{ href: '/dashboard', label: 'Kembali ke dashboard' }}
      secondary={{ href: '/login', label: 'Masuk dengan akun lain' }}
    />
  )
}
