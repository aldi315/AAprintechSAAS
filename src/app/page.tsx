import { Header } from '@/presentation/components/landing/Header'
import { HeroSection } from '@/presentation/components/landing/HeroSection'
import { ServicesSection } from '@/presentation/components/landing/ServicesSection'
import { HowItWorks } from '@/presentation/components/landing/HowItWorks'
import { FeatureCards } from '@/presentation/components/landing/FeatureCards'
import { FeaturesSection } from '@/presentation/components/landing/FeaturesSection'
import { TemplatesShowcase } from '@/presentation/components/landing/TemplatesShowcase'
import { PricingSection } from '@/presentation/components/landing/PricingSection'
import { WorkModes } from '@/presentation/components/landing/WorkModes'
import { Footer } from '@/presentation/components/landing/Footer'
import { bodyFont } from '@/presentation/components/landing/fonts'

// Katalog template dibaca dari database, jadi halaman ini dirender per request
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'AAP Wedding | Undangan Pernikahan Digital Premium',
  description: 'Buat undangan pernikahan digital elegan dengan mudah. Lengkap dengan RSVP, galeri foto, dan peta lokasi. Bisa ditambah buku tamu QR.',
}

export default function Home() {
  return (
    <div
      className={`${bodyFont.variable} min-h-screen bg-white text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}
    >
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <HowItWorks />
        <FeatureCards />
        <FeaturesSection />
        <TemplatesShowcase />
        <WorkModes />
        <PricingSection />
      </main>
      <Footer />
    </div>
  )
}
