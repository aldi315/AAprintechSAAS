import { Header } from './Header'
import { Footer } from './Footer'
import { bodyFont } from './fonts'

/** Kontak publik AA Printech di halaman legal */
const CONTACT = { label: '+62 816-1122-201', href: 'https://wa.me/628161122201' }

export const legalLinkClass = 'font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4'

/** Kerangka halaman Kebijakan Privasi dan Syarat Ketentuan */
export function LegalPage({ title, effective, children }: { title: string; effective: string; children: React.ReactNode }) {
  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}>
      <Header />
      <main className="mx-auto max-w-2xl px-4 pb-20 pt-28 text-[15px] leading-relaxed text-[#4A3A22] sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-[#6B5A40]">Berlaku sejak {effective}</p>
        {children}
      </main>
      <Footer />
    </div>
  )
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold tracking-tight text-[#3A2508]">{title}</h2>
      <div className="mt-3 space-y-3 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{children}</div>
    </section>
  )
}

export function LegalContact() {
  return (
    <a href={CONTACT.href} target="_blank" rel="noopener noreferrer" className={legalLinkClass}>
      WhatsApp {CONTACT.label}
    </a>
  )
}
