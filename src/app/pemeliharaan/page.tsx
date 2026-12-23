import { StatusScreen } from '@/presentation/components/StatusScreen'

export const metadata = {
  title: 'Sedang dalam pemeliharaan | AA Printech',
  robots: { index: false },
}

export default function MaintenancePage() {
  return (
    <StatusScreen
      code="503"
      title="Sedang dalam pemeliharaan"
      description="Dashboard ditutup sementara karena sedang ada perbaikan. Undangan yang sudah terbit tetap bisa dibuka tamu. Silakan coba lagi beberapa saat lagi."
      primary={{ href: '/dashboard', label: 'Coba lagi' }}
      secondary={{ href: '/', label: 'Ke halaman utama' }}
    />
  )
}
