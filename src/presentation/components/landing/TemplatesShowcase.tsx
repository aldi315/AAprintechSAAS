import Link from 'next/link'
import { SparklePattern, Glow } from './Patterns'

const templates = [
  {
    name: 'Elegant Rose',
    tier: 'Premium',
    couple: ['Dimas', 'Sekar'],
    image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=600&auto=format&fit=crop',
    overlay: 'from-[#3B2626]/10 via-[#3B2626]/40 to-[#3B2626]/95',
    accent: 'text-[#E9C9B8]',
    nameClass: 'font-semibold',
  },
  {
    name: 'Modern Minimalist',
    tier: 'Gratis',
    couple: ['Arya', 'Nadia'],
    image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=600&auto=format&fit=crop',
    overlay: 'from-[#1C1C1C]/0 via-[#1C1C1C]/35 to-[#1C1C1C]/95',
    accent: 'text-[#D9D9D9]',
    nameClass: 'font-light tracking-tight',
  },
  {
    name: 'Floral Garden',
    tier: 'Premium',
    couple: ['Bayu', 'Laras'],
    image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?q=80&w=600&auto=format&fit=crop',
    overlay: 'from-[#22362B]/0 via-[#22362B]/40 to-[#22362B]/95',
    accent: 'text-[#C9DCC3]',
    nameClass: 'font-bold',
  },
]

export function TemplatesShowcase() {
  return (
    <section id="template" className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(155deg,#4A300B_0%,#2E1D08_55%,#1F1405_100%)] py-24 text-white">
      <SparklePattern id="sparkle-templates" color="#E2B21C" opacity={0.18} />
      <Glow color="rgba(226,178,28,0.35)" className="-left-40 -top-40 h-[560px] w-[560px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[20ch] text-3xl font-bold leading-[1.1] tracking-tight md:text-[2.75rem]">
              Template yang tetap terasa milik kalian.
            </h2>
            <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-[#F1E3BF]">
              Setiap template bisa diubah warna, foto, urutan bagian, dan musiknya lewat editor visual.
            </p>
          </div>
          <Link href="/login" className="shrink-0 font-medium text-[#E2B21C] underline decoration-[#E2B21C]/40 underline-offset-[6px] hover:decoration-[#E2B21C]">
            Lihat semua template
          </Link>
        </div>

        <div className="-mx-4 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0">
          {templates.map((tpl) => (
            <figure key={tpl.name} className="w-[72%] shrink-0 snap-start sm:w-auto">
              <div className="relative aspect-[9/14] overflow-hidden rounded-[1.75rem] bg-[#24170A]">
                <img src={tpl.image} alt={`Contoh template ${tpl.name}`} className="absolute inset-0 h-full w-full object-cover" />
                <div className={`absolute inset-0 bg-gradient-to-b ${tpl.overlay}`} />
                <div className="absolute inset-x-0 bottom-0 p-6 text-center">
                  <p className={`text-[11px] tracking-[0.2em] ${tpl.accent}`}>Pernikahan</p>
                  <p className={`mt-2 text-3xl leading-tight text-white ${tpl.nameClass}`}>
                    {tpl.couple[0]} &amp; {tpl.couple[1]}
                  </p>
                </div>
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between">
                <span className="font-medium">{tpl.name}</span>
                <span className="text-sm text-[#E0C27A]">{tpl.tier}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
