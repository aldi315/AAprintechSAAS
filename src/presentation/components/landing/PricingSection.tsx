import { Check } from 'lucide-react'
import Link from 'next/link'
import { LatticePattern } from './Patterns'

const plans = [
  {
    name: 'Gratis',
    price: 'Rp 0',
    note: 'untuk mencoba',
    description: 'Untuk acara kecil dan keluarga dekat.',
    features: ['1 template dasar', 'Hingga 50 tamu', 'RSVP online', 'Tautan aaprintech.com/nama', 'Ada tanda AAP Wedding'],
    highlight: false,
    btnText: 'Mulai gratis',
  },
  {
    name: 'Premium',
    price: 'Rp 149rb',
    note: 'per undangan',
    description: 'Semua fitur untuk satu pernikahan.',
    features: ['Semua template premium', 'Tamu tanpa batas', 'Galeri foto dan video', 'Subdomain sendiri', 'Check-in dengan QR', 'Tanpa tanda AAP Wedding'],
    highlight: true,
    btnText: 'Pilih Premium',
  },
  {
    name: 'Reseller',
    price: 'Hubungi kami',
    note: 'harga sesuai volume',
    description: 'Untuk vendor undangan dan wedding organizer.',
    features: ['Undangan tanpa batas', 'Logo dan brand sendiri', 'Domain sendiri', 'Kelola banyak klien', 'Dukungan prioritas'],
    highlight: false,
    btnText: 'Hubungi tim sales',
  },
]

export function PricingSection() {
  return (
    <section id="harga" className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(160deg,#FFF9EC_0%,#FFF0C8_100%)] py-24">
      <LatticePattern id="lattice-pricing" color="#C99416" opacity={0.3} className="[mask-image:linear-gradient(to_bottom,black,transparent_50%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="max-w-[22ch] text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
          Pilih paket sesuai acara Anda.
        </h2>

        <div className="mt-14 grid overflow-hidden rounded-3xl bg-white ring-1 ring-[#3A2508]/10 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col p-8 lg:p-10 ${
                plan.highlight ? 'bg-[#3A2508] text-white' : 'text-[#22180A] border-[#3A2508]/10 max-md:border-b last:border-b-0'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {plan.highlight && <span className="text-sm text-[#E2B21C]">Paling banyak dipilih</span>}
              </div>
              <p className={`mt-2 ${plan.highlight ? 'text-[#F1E3BF]' : 'text-[#5A4A33]'}`}>{plan.description}</p>

              <p className="mt-8 text-4xl font-extrabold tracking-tight">{plan.price}</p>
              <p className={`mt-1 text-sm ${plan.highlight ? 'text-[#E0C27A]' : 'text-[#7A6A50]'}`}>{plan.note}</p>

              <ul className="mt-8 flex-1 space-y-3">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.highlight ? 'text-[#E2B21C]' : 'text-[#A6720F]'}`} aria-hidden="true" />
                    <span className={plan.highlight ? 'text-[#F6EBC8]' : 'text-[#4A3A22]'}>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/login"
                className={`mt-10 block rounded-full py-3 text-center font-medium transition-colors ${
                  plan.highlight
                    ? 'bg-[#E2B21C] text-[#24170A] hover:bg-[#EEC63A]'
                    : 'border border-[#3A2508]/25 text-[#3A2508] hover:border-[#3A2508]'
                }`}
              >
                {plan.btnText}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
