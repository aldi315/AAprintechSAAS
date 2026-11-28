import Link from 'next/link'
import { Glow } from './Patterns'

const points = [
  'Logo dan warna brand Anda di setiap undangan klien',
  'Domain sendiri, misalnya undangan.studioanda.com',
  'Kelola semua klien dan undangan dari satu akun',
  'Tanpa batas jumlah undangan yang dibuat',
]

const clients = [
  { couple: 'Raka & Ayu', date: '14 Feb 2027', status: 'Aktif' },
  { couple: 'Bayu & Laras', date: '2 Mar 2027', status: 'Draf' },
  { couple: 'Arya & Nadia', date: '20 Mar 2027', status: 'Aktif' },
]

export function ResellerSection() {
  return (
    <section id="reseller" className="relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-white to-[#FFF9EC] py-24">
      <Glow color="rgba(255,214,120,0.5)" className="-left-40 top-1/2 h-[520px] w-[520px] -translate-y-1/2" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20">
        <div className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-2xl ring-1 ring-[#3A2508]/12">
            <div className="flex items-center gap-3 border-b border-[#3A2508]/10 bg-[#FFF7DB] px-4 py-3">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3A2508]/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3A2508]/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3A2508]/15" />
              </span>
              <span className="truncate rounded-md bg-white px-3 py-1 text-xs text-[#5A4A33]">undangan.studiokirana.com</span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7A3E57] font-bold text-white">K</span>
                <span className="font-semibold text-[#22180A]">Studio Kirana</span>
              </div>
              <ul className="mt-6 divide-y divide-[#3A2508]/10">
                {clients.map((c) => (
                  <li key={c.couple} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold text-[#22180A]">{c.couple}</p>
                      <p className="text-sm text-[#6B5A40]">{c.date}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                        c.status === 'Aktif' ? 'bg-[#E3ECE2] text-[#2F6B4F]' : 'bg-[#F3EEE6] text-[#A6720F]'
                      }`}
                    >
                      {c.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="max-w-[20ch] text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
            Punya usaha undangan atau wedding organizer?
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg leading-relaxed text-[#5A4A33]">
            Jual undangan digital dengan nama bisnis Anda sendiri. Klien melihat brand Anda, bukan kami.
          </p>
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex gap-3 text-[#22180A]">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E2B21C]" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/register"
            className="mt-10 inline-block rounded-full border border-[#3A2508] px-7 py-3.5 font-medium text-[#3A2508] hover:bg-[#3A2508] hover:text-white transition-colors"
          >
            Daftar sebagai reseller
          </Link>
        </div>
      </div>
    </section>
  )
}
