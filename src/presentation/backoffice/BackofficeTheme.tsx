import { themeCss, type DashboardTheme } from '@/lib/dashboard-theme.shared'

/**
 * Menyuntikkan token warna tema backoffice. Karena hanya dirender di layout admin/dashboard,
 * tema otomatis tidak berlaku lagi saat pengguna pindah ke landing page.
 * Nilai warna sudah divalidasi (#RRGGBB) sehingga aman dimasukkan ke CSS.
 */
export function BackofficeTheme({ theme }: { theme: DashboardTheme }) {
  // <style> biasa (tanpa href/precedence) agar ikut dilepas saat layout di-unmount
  // dan langsung berganti ketika tema diubah lalu halaman di-refresh.
  return <style data-bo-theme="">{themeCss(theme)}</style>
}
