import { QrCode, Link2, Image as ImageIcon, Users, MapPin, Smartphone } from 'lucide-react'
import { LatticePattern } from './Patterns'

const features = [
  {
    icon: Users,
    title: 'Manajemen tamu',
    description: 'Daftar tamu, status kehadiran, jumlah orang, dan ucapan tersimpan di satu tempat.',
  },
  {
    icon: QrCode,
    title: 'Check-in dengan QR',
    description: 'Setiap tamu punya kode QR unik. Pindai di pintu masuk, buku tamu terisi sendiri. Fitur tambahan.',
  },
  {
    icon: Link2,
    title: 'Alamat bisa dipilih',
    description: 'Tentukan sendiri akhiran tautannya, misalnya raka-ayu, sebelum undangan diterbitkan.',
  },
  {
    icon: ImageIcon,
    title: 'Galeri foto',
    description: 'Tampilkan foto prewedding dalam galeri yang nyaman dilihat di layar ponsel.',
  },
  {
    icon: MapPin,
    title: 'Acara dan peta',
    description: 'Jadwal akad dan resepsi lengkap dengan tombol petunjuk arah ke lokasi.',
  },
  {
    icon: Smartphone,
    title: 'Ringan di semua perangkat',
    description: 'Tampil rapi dan dimuat cepat di HP, tablet, maupun laptop tamu.',
  },
]

const responses = [
  { name: 'Budi Santoso', status: 'Hadir', detail: '2 orang', tone: 'text-[#2F6B4F]' },
  { name: 'Keluarga Wiranata', status: 'Hadir', detail: '4 orang', tone: 'text-[#2F6B4F]' },
  { name: 'Sari Lestari', status: 'Tidak hadir', detail: 'Titip doa', tone: 'text-[#9A4B3C]' },
  { name: 'Dimas Pratama', status: 'Belum menjawab', detail: 'Dikirim 3 hari lalu', tone: 'text-[#7A6A50]' },
]

function GuestDashboardMock() {
  const total = 264
  const hadir = 182
  const tidak = 24
  const belum = total - hadir - tidak

  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_30px_60px_-35px_rgba(58,37,8,0.45)] ring-1 ring-[#3A2508]/10 sm:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-lg font-bold text-[#3A2508]">Raka &amp; Ayu</p>
        <p className="text-sm text-[#6B5A40]">{total} undangan terkirim</p>
      </div>

      <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-[#F6EBC8]" role="img" aria-label={`${hadir} hadir, ${tidak} tidak hadir, ${belum} belum menjawab`}>
        <div className="bg-[#3A2508]" style={{ width: `${(hadir / total) * 100}%` }} />
        <div className="bg-[#E2B21C]" style={{ width: `${(tidak / total) * 100}%` }} />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-4">
        <div>
          <dt className="flex items-center gap-2 text-sm text-[#6B5A40]"><span className="h-2 w-2 rounded-full bg-[#3A2508]" />Hadir</dt>
          <dd className="mt-1 text-2xl font-semibold text-[#22180A]">{hadir}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-sm text-[#6B5A40]"><span className="h-2 w-2 rounded-full bg-[#E2B21C]" />Tidak hadir</dt>
          <dd className="mt-1 text-2xl font-semibold text-[#22180A]">{tidak}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-sm text-[#6B5A40]"><span className="h-2 w-2 rounded-full bg-[#F6EBC8] ring-1 ring-[#3A2508]/15" />Belum</dt>
          <dd className="mt-1 text-2xl font-semibold text-[#22180A]">{belum}</dd>
        </div>
      </dl>

      <ul className="mt-7 divide-y divide-[#3A2508]/10 border-t border-[#3A2508]/10">
        {responses.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-4 py-3">
            <span className="truncate text-[15px] text-[#22180A]">{r.name}</span>
            <span className="shrink-0 text-right text-sm">
              <span className={`font-medium ${r.tone}`}>{r.status}</span>
              <span className="ml-2 text-[#9A8A6E]">{r.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function FeaturesSection() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#FFF9EC_0%,#FFF0C8_100%)] py-24">
      <LatticePattern id="lattice-features" color="#C99416" opacity={0.3} className="[mask-image:radial-gradient(ellipse_55%_70%_at_0%_100%,black,transparent)]" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <h2 className="max-w-[18ch] text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
            Semua tamu tercatat, tanpa spreadsheet.
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg leading-relaxed text-[#5A4A33]">
            Anda tahu siapa yang akan datang, siapa yang berhalangan, dan berapa kursi yang perlu disiapkan.
          </p>

          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#A6720F]" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="font-semibold text-[#22180A]">{title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#5A4A33]">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:pt-4">
          <GuestDashboardMock />
        </div>
      </div>
    </section>
  )
}
