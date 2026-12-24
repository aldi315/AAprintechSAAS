/** Layanan Kami: pintu masuk ke tiap katalog. Katalog video terbuka setelah admin menampilkan video pertama. */
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { hasVideoDesigns } from '@/application/queries/video-design.queries'
import { FrameCanvas } from '@/presentation/components/filter/FrameCanvas'
import { SampleScene } from '@/presentation/components/filter/SampleScene'
import { CoupleFigure } from './WorkModeFigures'

const phone = 'absolute left-1/2 top-9 w-39 -translate-x-1/2 rounded-[1.6rem] bg-[#24170A] p-1.5 shadow-[0_24px_40px_-18px_rgba(36,23,10,0.6)] transition-transform duration-500 group-hover:-translate-y-2 motion-reduce:transition-none'

const DigitalArt = () => (
  <span className={phone}>
    <span className="relative flex aspect-[9/17] flex-col items-center overflow-hidden rounded-[1.25rem] bg-[#22372B] pt-5 text-center text-[#F1E3BF]">
      <span className="absolute inset-2 rounded-[1rem] border border-[#E3CB8F]/50" />
      <span className="text-[0.6rem]">Undangan Pernikahan</span>
      <span className="mt-1 text-lg font-bold leading-tight text-[#F3DB8D]">Raka<br />&amp; Ayu</span>
      <CoupleFigure className="mt-2 w-[62%]" />
      <span className="mt-2 rounded-full bg-[#E2B21C] px-3 py-1 text-[0.6rem] font-semibold text-[#24170A]">Buka undangan</span>
    </span>
  </span>
)

const FilterArt = () => (
  <span className={phone}>
    <span className="relative block aspect-[9/16] overflow-hidden rounded-[1.25rem]">
      <SampleScene />
      <FrameCanvas slug="lingkar-bunga" scale={0.4} />
    </span>
  </span>
)

const PrintArt = () => (
  <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:-translate-y-2 motion-reduce:transition-none">
    <g transform="rotate(-9 150 160)">
      <rect x="58" y="66" width="118" height="176" rx="4" fill="#24170A" opacity="0.16" transform="translate(8 12)" />
      <rect x="58" y="66" width="118" height="176" rx="4" fill="#7A2F3D" />
      <rect x="67" y="75" width="100" height="158" rx="2" fill="none" stroke="#F3DB8D" strokeWidth="1.5" />
      <path d="M117 112 l26 30 l-26 30 l-26 -30 z" fill="none" stroke="#F3DB8D" strokeWidth="2" />
      <text x="117" y="150" textAnchor="middle" fontSize="21" fontWeight="700" fill="#F3DB8D">R&amp;A</text>
      <path d="M92 200 h50 M102 210 h30" stroke="#F3DB8D" strokeWidth="2" strokeLinecap="round" />
    </g>
    <g transform="rotate(8 200 170)">
      <rect x="138" y="82" width="118" height="176" rx="4" fill="#24170A" opacity="0.2" transform="translate(8 12)" />
      <rect x="138" y="82" width="118" height="176" rx="4" fill="#FFFBEE" />
      <path d="M150 240 V140 a47 47 0 0 1 94 0 V240 z" fill="none" stroke="#C99416" strokeWidth="2" />
      <text x="197" y="136" textAnchor="middle" fontSize="8.500" fill="#6B5A40">Undangan Pernikahan</text>
      <text x="197" y="162" textAnchor="middle" fontSize="19" fontWeight="700" fill="#3A2508">Raka</text>
      <text x="197" y="182" textAnchor="middle" fontSize="19" fontWeight="700" fill="#3A2508">&amp; Ayu</text>
      <path d="M176 198 h42 M182 208 h30 M172 218 h50" stroke="#D9C894" strokeWidth="3" strokeLinecap="round" />
    </g>
  </svg>
)

const VideoArt = () => (
  <span className="absolute left-1/2 top-1/2 block w-[82%] max-w-68 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-[#24170A] p-1.5 shadow-[0_24px_40px_-18px_rgba(36,23,10,0.6)]">
    <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[linear-gradient(180deg,#EBC39B,#A5795B)]">
      <CoupleFigure className="absolute left-1/2 top-[14%] w-[52%] -translate-x-1/2" />
      <span className="absolute bottom-3 left-3">
        <svg viewBox="0 0 56 56" className="h-11 w-11"><circle cx="28" cy="28" r="28" fill="#FFFBEE" /><path d="M23 18 l16 10 l-16 10 z" fill="#3A2508" /></svg>
      </span>
    </span>
    <span className="flex items-center gap-2 px-2 pb-1 pt-2.5"><span className="h-1.5 flex-1 rounded-full bg-[#6B4A1D]"><span className="block h-full w-[38%] rounded-full bg-[#E2B21C]" /></span><span className="text-[0.65rem] text-[#F1E3BF]">0:24</span></span>
  </span>
)

const services: { title: string; description: string; tone: string; art: React.ReactNode; href: string; action: string }[] = [
  { title: 'Undangan Digital', description: 'Undangan online dengan RSVP dan peta. Bisa ditambah QR Check-in dan Filter Selfie.', tone: 'bg-[#DCE5CF]', art: <DigitalArt />, href: '/#template', action: 'Lihat template' },
  { title: 'Undangan Cetak', description: 'Buka setiap desain sebagai flipbook sebelum dicetak.', tone: 'bg-[#F6DFD6]', art: <PrintArt />, href: '/undangan-cetak', action: 'Lihat katalog' },
  { title: 'Undangan Video', description: 'Kabar bahagia dalam video singkat yang mudah dikirim lewat chat.', tone: 'bg-[#E9DFD0]', art: <VideoArt />, href: '/undangan-video', action: 'Putar contohnya' },
  { title: 'Filter Selfie', description: 'Bingkai foto dengan nama kalian untuk Story para tamu.', tone: 'bg-[#F9E3A6]', art: <FilterArt />, href: '/filter-selfie', action: 'Coba filternya' },
]

export async function ServicesSection() {
  const showVideo = await hasVideoDesigns()
  return (
    <section id="layanan" className="scroll-mt-16 bg-white pb-8 pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">Layanan Kami</h2>
        <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-[#5A4A33]">Dari undangan sampai kenang-kenangan tamu, semuanya di satu tempat.</p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s) => {
            const body = (
              <>
                <span className={`relative block h-72 overflow-hidden rounded-[1.5rem] ${s.tone}`} aria-hidden="true">{s.art}</span>
                <span className="mt-5 block text-xl font-bold tracking-tight text-[#22180A]">{s.title}</span>
                <span className="mt-1.5 block leading-relaxed text-[#5A4A33]">{s.description}</span>
              </>
            )
            return (
              <li key={s.title}>
                {showVideo || s.href !== '/undangan-video' ? (
                  <Link href={s.href} className="group flex h-full flex-col rounded-[1.5rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8860B]">
                    {body}
                    <span className="mt-auto pt-4"><span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#3A2508] px-5 text-sm font-semibold text-white transition-colors group-hover:bg-[#573A12]">{s.action}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></span>
                  </Link>
                ) : (
                  <div className="flex h-full flex-col">
                    {body}
                    <span className="mt-auto pt-4"><span className="inline-flex min-h-11 items-center rounded-full bg-[#F3EAD3] px-5 text-sm font-semibold text-[#6B5A40]">Segera hadir</span></span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
