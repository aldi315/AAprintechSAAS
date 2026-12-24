import { SCENES } from './FeatureScenes'
import { SparklePattern } from './Patterns'

const cards: { scene: keyof typeof SCENES; title: string; description: string }[] = [
  { scene: 'full', title: 'Fitur Lengkap', description: 'Galeri, cerita, peta, musik, dan hitung mundur. Tampilkan atau sembunyikan sesuka Anda.' },
  { scene: 'stats', title: 'Statistik', description: 'Lihat jumlah kunjungan undangan, jawaban RSVP, dan ucapan dari para tamu.' },
  { scene: 'edit', title: 'Edit Sendiri', description: 'Ubah isinya dari HP atau laptop dan lihat hasilnya langsung. Kesulitan? Hubungi kami.' },
  { scene: 'send', title: 'Kirim Undangan', description: 'Teks pesan WhatsApp siap pakai dan bisa diubah, lengkap dengan nama tamu dan foto Anda.' },
  { scene: 'theme', title: 'Ubah Tema', description: 'Ganti template dengan mudah. Data acara dan daftar tamu tidak perlu diisi ulang.' },
  { scene: 'custom', title: 'Custom', description: 'Pilih sendiri warna undangan serta jenis huruf untuk judul, nama, dan isi teks.' },
  { scene: 'file', title: 'Export File', description: 'Unduh daftar RSVP beserta ucapan tamu ke Excel atau PDF, siap dicetak.' },
  { scene: 'guide', title: 'Panduan', description: 'Langkah awal tampil di dashboard, dari membuat sampai menerbitkan. Masih bingung? Chat admin.' },
]

export function FeatureCards() {
  return (
    <section id="fitur" className="relative scroll-mt-16 bg-[#FFF9EC] pb-24">
      {/* Bidang emas berhenti di tengah baris kartu pertama */}
      <div className="absolute inset-x-0 top-0 h-[30rem] overflow-hidden bg-[linear-gradient(120deg,#B8932B_0%,#9C7612_60%,#80600C_100%)] sm:h-[29rem]" aria-hidden="true">
        <SparklePattern id="sparkle-feature-cards" color="#FFE9A8" opacity={0.2} />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <h2 className="text-balance text-center text-3xl font-bold leading-[1.1] tracking-tight text-white md:text-[2.75rem]">
          Semua bisa Anda atur sendiri.
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-center text-lg leading-relaxed text-[#FFF3CF]">
          Dari memilih tema sampai mengunduh daftar tamu, semuanya lewat satu dashboard.
        </p>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-7 lg:grid-cols-4">
          {cards.map(({ scene, title, description }) => {
            const Picture = SCENES[scene]
            return (
              <li key={title} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-[0_24px_48px_-28px_rgba(58,37,8,0.5)] sm:flex-col sm:gap-0 sm:rounded-[1.75rem] sm:p-6 sm:text-center">
                <div className="w-[42%] shrink-0 sm:w-full"><Picture /></div>
                <div>
                  <h3 className="text-lg font-semibold text-[#22180A] sm:mt-5 sm:text-xl">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#5A4A33] sm:mt-2 sm:text-[15px]">{description}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
