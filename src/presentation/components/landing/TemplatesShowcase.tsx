import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { SparklePattern, Glow } from './Patterns'
import { TemplateCatalog } from './TemplateCatalog'

export async function TemplatesShowcase() {
  const templates = await getPublicTemplates()

  return (
    <section id="template" className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(155deg,#4A300B_0%,#2E1D08_55%,#1F1405_100%)] py-24 text-white">
      <SparklePattern id="sparkle-templates" color="#E2B21C" opacity={0.18} />
      <Glow color="rgba(226,178,28,0.35)" className="-left-40 -top-40 h-[560px] w-[560px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="max-w-[20ch] text-3xl font-bold leading-[1.1] tracking-tight md:text-[2.75rem]">
          Katalog template undangan.
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#F1E3BF]">
          Lihat contoh setiap template tanpa perlu daftar. Warna, foto, urutan bagian, dan musiknya bisa diubah lewat editor visual.
        </p>

        <TemplateCatalog templates={templates} />
      </div>
    </section>
  )
}
