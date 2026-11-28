import { StatusScreen } from '@/presentation/components/StatusScreen'

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="Halaman tidak ditemukan"
      description="Alamat ini tidak ada atau sudah dipindahkan. Periksa lagi tautannya, atau kembali ke beranda."
      primary={{ href: '/', label: 'Kembali ke beranda' }}
      secondary={{ href: '/login', label: 'Masuk ke dashboard' }}
    />
  )
}
