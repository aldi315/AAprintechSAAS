import { Check } from 'lucide-react'
import Link from 'next/link'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { getFeaturePrices } from '@/lib/features'
import { FEATURES, formatPrice } from '@/lib/features.shared'
import { LatticePattern } from './Patterns'

const formatRp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

const included = [
  'Tamu tanpa batas dengan tautan bernama',
  'RSVP online dan ucapan tamu',
  'Galeri foto, musik, dan peta lokasi',
  'Edit undangan kapan saja, termasuk setelah terbit',
  'Aktif minimal 6 bulan sejak dipublikasikan',
]

// Urutan pembayaran memang berurutan, jadi pakai nomor
const steps = [
  { title: 'Buat dan edit gratis', description: 'Pilih template, isi data mempelai dan acara, lalu lihat hasilnya.' },
  { title: 'Tambah fitur bila perlu', description: 'QR Check-in untuk buku tamu, Filter Selfie untuk Story para tamu. Bisa juga ditambah setelah terbit.' },
  { title: 'Bayar saat siap terbit', description: 'Harga template ditambah fitur yang dipilih, sekali bayar per undangan.' },
  { title: 'Terbitkan dan bagikan', description: 'Setelah pembayaran dikonfirmasi, undangan bisa diterbitkan dan dikirim ke tamu.' },
]

export async function PricingSection() {
  const [templates, featurePrices] = await Promise.all([getPublicTemplates(), getFeaturePrices()])
  const prices = templates.map((t) => t.price)
  const paid = prices.filter((p) => p > 0)
  const hasFree = prices.some((p) => p === 0)
  const priceLabel = paid.length
    ? Math.min(...paid) === Math.max(...paid)
      ? formatRp(paid[0])
      : `${formatRp(Math.min(...paid))} – ${formatRp(Math.max(...paid))}`
    : 'Gratis'

  return (
    <section id="harga" className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(160deg,#FFF9EC_0%,#FFF0C8_100%)] py-24">
      <LatticePattern id="lattice-pricing" color="#C99416" opacity={0.3} className="[mask-image:linear-gradient(to_bottom,black,transparent_50%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="max-w-[22ch] text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
          Bayar per undangan, tanpa langganan.
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#5A4A33]">
          Harga mengikuti template yang Anda pilih. Lihat harga setiap template di katalog di atas.
        </p>

        <div className="mt-14 grid overflow-hidden rounded-3xl bg-white ring-1 ring-[#3A2508]/10 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col bg-[#3A2508] p-8 text-white lg:p-10">
            <p className="text-sm text-[#E0C27A]">Harga per undangan</p>
            <p className="mt-3 text-4xl font-extrabold tracking-tight">{priceLabel}</p>
            {hasFree && paid.length > 0 && (
              <p className="mt-2 text-sm text-[#F1E3BF]">Ada juga template gratis.</p>
            )}
            <ul className="mt-8 flex-1 space-y-3">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B21C]" aria-hidden="true" />
                  <span className="text-[#F6EBC8]">{item}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-8 space-y-2 border-t border-white/15 pt-6">
              <dt className="text-sm text-[#E0C27A]">Fitur tambahan per undangan</dt>
              {FEATURES.map((f) => (
                <dd key={f.key} className="flex justify-between gap-4 text-[#F6EBC8]"><span>{f.name}</span><span className="shrink-0 font-semibold text-white">{formatPrice(featurePrices[f.key])}</span></dd>
              ))}
            </dl>
            <Link
              href="/register"
              className="mt-10 block rounded-full bg-[#E2B21C] py-3 text-center font-semibold text-[#24170A] transition-colors hover:bg-[#EEC63A]"
            >
              Mulai buat undangan
            </Link>
          </div>

          <ol className="flex flex-col justify-center gap-8 p-8 lg:p-10">
            {steps.map((step, idx) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBF1D3] text-sm font-bold text-[#6B4310]">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-[#22180A]">{step.title}</h3>
                  <p className="mt-1 leading-relaxed text-[#5A4A33]">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
