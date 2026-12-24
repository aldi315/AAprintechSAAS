import { LatticePattern } from './Patterns'

const steps = [
  {
    title: 'Pilih template',
    description: 'Mulai dari desain yang sudah jadi, lalu sesuaikan warna, foto, dan musik.',
  },
  {
    title: 'Isi cerita dan acara',
    description: 'Tambahkan profil mempelai, kisah cinta, jadwal akad dan resepsi, serta lokasi di peta.',
  },
  {
    title: 'Kirim tautan ke tamu',
    description: 'Tambahkan daftar tamu, lalu bagikan tautan bernama lewat WhatsApp, satu per satu atau sekaligus.',
  },
  {
    title: 'Terima RSVP dan check-in',
    description: 'Jawaban tamu masuk ke dashboard. Dengan tambahan QR Check-in, pindai QR tamu di hari H untuk mengisi buku tamu.',
  },
]

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-white to-[#FFF9EC] py-24">
      <LatticePattern id="lattice-steps" color="#D4A017" opacity={0.35} className="[mask-image:radial-gradient(ellipse_50%_80%_at_100%_0%,black,transparent)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="max-w-[22ch] text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
          Dari desain sampai buku tamu, dalam empat langkah.
        </h2>

        <ol className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, idx) => (
            <li key={step.title} className="relative">
              <div className="flex items-center gap-4">
                <span className="text-5xl font-extrabold leading-none tracking-tight text-[#E2B21C]">
                  {idx + 1}
                </span>
                {idx < steps.length - 1 && (
                  <span className="hidden h-px flex-1 bg-[#3A2508]/15 lg:block" aria-hidden="true" />
                )}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#22180A]">{step.title}</h3>
              <p className="mt-2 max-w-[34ch] leading-relaxed text-[#5A4A33]">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
