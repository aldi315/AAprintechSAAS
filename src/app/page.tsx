import { Header } from '@/presentation/components/landing/Header'
import { HeroSection } from '@/presentation/components/landing/HeroSection'
import { HowItWorks } from '@/presentation/components/landing/HowItWorks'
import { FeaturesSection } from '@/presentation/components/landing/FeaturesSection'
import { TemplatesShowcase } from '@/presentation/components/landing/TemplatesShowcase'
import { PricingSection } from '@/presentation/components/landing/PricingSection'
import { Footer } from '@/presentation/components/landing/Footer'
import { ContactAdmin } from '@/presentation/components/ContactAdmin'
import { bodyFont } from '@/presentation/components/landing/fonts'

// Katalog template dibaca dari database, jadi halaman ini dirender per request
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'AAP Wedding | Undangan Pernikahan Digital Premium',
  description: 'Buat undangan pernikahan digital elegan dengan mudah. Tersedia fitur manajemen RSVP, galeri premium, dan custom domain.',
}

export default function Home() {
  return (
    <div
      className={`${bodyFont.variable} min-h-screen bg-white text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}
    >
      <Header />
      <main>
        <HeroSection />
        <HowItWorks />
        <FeaturesSection />
        <TemplatesShowcase />
        <PricingSection />
      </main>
      <Footer />
      <ContactAdmin />
    </div>
  )
}
