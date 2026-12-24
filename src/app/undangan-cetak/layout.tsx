import { Header } from '@/presentation/components/landing/Header'
import { Footer } from '@/presentation/components/landing/Footer'
import { bodyFont } from '@/presentation/components/landing/fonts'

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}>
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6">{children}</main>
      <Footer />
    </div>
  )
}
