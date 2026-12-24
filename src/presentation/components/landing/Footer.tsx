import Link from 'next/link'
import { hasVideoDesigns } from '@/application/queries/video-design.queries'
import { SparklePattern, Glow } from './Patterns'
import { Logo } from './Logo'

const columns = [
  {
    title: 'Produk',
    links: [
      { href: '/#cara-kerja', label: 'Cara kerja' },
      { href: '/#fitur', label: 'Fitur' },
      { href: '/#template', label: 'Template' },
      { href: '/#harga', label: 'Harga' },
      { href: '/undangan-cetak', label: 'Undangan cetak' },
      { href: '/undangan-video', label: 'Undangan video' },
      { href: '/filter-selfie', label: 'Filter Selfie' },
      { href: '/form', label: 'Form Pemesanan Manual' },
    ],
  },
  {
    title: 'Akun',
    links: [
      { href: '/register', label: 'Daftar' },
      { href: '/login', label: 'Masuk' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/syarat-ketentuan', label: 'Syarat dan ketentuan' },
      { href: '/kebijakan-privasi', label: 'Kebijakan privasi' },
    ],
  },
]

export async function Footer() {
  const showVideo = await hasVideoDesigns()
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#2E1D08_0%,#1A1006_100%)] text-white">
      <SparklePattern id="sparkle-footer" color="#E2B21C" opacity={0.14} />
      <Glow color="rgba(226,178,28,0.3)" className="-right-40 -top-40 h-[520px] w-[520px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 md:flex-row md:items-center">
          <p className="max-w-[20ch] text-3xl font-bold leading-[1.15] tracking-tight md:text-4xl">
            Siapkan undangan pertama Anda hari ini.
          </p>
          <Link
            href="/register"
            className="rounded-full bg-[#E2B21C] px-7 py-3.5 font-medium text-[#24170A] hover:bg-[#EEC63A] transition-colors"
          >
            Buat undangan gratis
          </Link>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo className="h-7" />
            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-[#E0C27A]">
              Undangan pernikahan digital dengan RSVP, buku tamu QR, dan tautan undangan sendiri.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold">{col.title}</h4>
              <ul className="mt-4 space-y-3 text-sm text-[#F1E3BF]">
                {col.links.filter((l) => showVideo || l.href !== '/undangan-video').map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="border-t border-white/10 py-6 text-sm text-[#E0C27A]">
          © {new Date().getFullYear()} Undangan Digital oleh AAprintech
        </p>
      </div>
    </footer>
  )
}
