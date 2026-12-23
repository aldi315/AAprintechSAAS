'use client'
/**
 * Premium ClosingSection — "Terima Kasih" di atas foto berlapis gelap: ucapan
 * penutup, nama mempelai, keluarga besar, turut mengundang, salam penutup,
 * lalu footer gelap dengan kredit.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, nickname } from './shared'

export function ClosingSection({ data, props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const heading = (props.heading as string) || 'Terima Kasih'
  const subheading = (props.subheading as string) || 'Atas Kehadiran & Doa Restunya'
  const message = (props.message as string) || ''
  const signature = (props.signature as string) || 'Sampai Jumpa di Hari Bahagia Kami,'
  const names = (props.names as string) || (data.brideName.trim() ? `${nickname(data.groomName)} & ${nickname(data.brideName)}` : data.groomName)
  const groomFamily = (props.groomFamily as string) || ''
  const brideFamily = (props.brideFamily as string) || ''
  const alsoInviting = (props.alsoInviting as string) || ''
  const salam = (props.salam as string) ?? "Wassalamu'alaikum Warahmatullahi Wabarakatuh"
  const art = preset.art
  const imageUrl = (props.imageUrl as string) || art?.closing || art?.section || data.coverImage || ''
  const nameColor = art?.closingNames ?? c.primary
  const footerText = (props.footerText as string) || `${(props.footerLabel as string) || 'Undangan Pernikahan Digital'} oleh ${data.reseller.businessName}`

  return (
    <section className="relative w-full text-white" style={{ fontFamily: font.body }}>
      <div className="relative px-5 py-16 overflow-hidden">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className={`absolute inset-0 w-full h-full object-cover ${art ? '' : 'scale-110 blur-[3px]'}`} />
        )}
        <div className="absolute inset-0" style={{ backgroundColor: art ? art.closingTint ?? `${c.dark}8C` : `${c.overlay}99` }} />
        {!art && <div className="absolute inset-0 bg-black/30" />}
        <FadeInView variants={staggerContainer} className="relative max-w-md mx-auto">
          <motion.div variants={fadeUp} className="px-6 py-12 text-center border-b-2 backdrop-blur-[2px]" style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderColor: c.primary, borderRadius: preset.radius }}>
            <h2
              className="text-[44px] leading-none uppercase tracking-tight mb-2"
              style={{ fontFamily: font.title, fontWeight: 600, color: 'transparent', WebkitTextStroke: '1.5px #FFFFFF' }}
            >
              {heading}
            </h2>
            <p className="text-xl mb-5" style={{ fontFamily: font.eyebrow }}>{subheading}</p>
            {message && <p className="text-sm leading-[1.9] mb-8">{message}</p>}

            <span className="block h-px w-20 mx-auto bg-white/70 mb-8" />
            <p className="text-base">{signature}</p>
            <p className="text-[36px] mt-1 mb-8" style={{ fontFamily: font.names, color: nameColor, fontWeight: preset.titleWeight }}>{names}</p>

            {groomFamily && (
              <div className="mb-6">
                <p className="text-sm">Keluarga Besar</p>
                <p className="text-2xl" style={{ fontFamily: font.title, color: c.primary }}>Mempelai Pria</p>
                <p className="text-sm mt-2 whitespace-pre-line">{groomFamily}</p>
              </div>
            )}
            {brideFamily && (
              <div className="mb-8">
                <p className="text-sm">Keluarga Besar</p>
                <p className="text-2xl" style={{ fontFamily: font.title, color: c.primary }}>Mempelai Wanita</p>
                <p className="text-sm mt-2 whitespace-pre-line">{brideFamily}</p>
              </div>
            )}
            {alsoInviting && (
              <div className="mb-8">
                <p className="text-sm mb-3">Turut Mengundang:</p>
                <p className="text-sm leading-[2] whitespace-pre-line">{alsoInviting}</p>
              </div>
            )}
            {salam && <p className="text-sm">{salam}</p>}
          </motion.div>
        </FadeInView>
      </div>

      <div className="px-6 py-14 text-center" style={{ backgroundColor: c.dark, color: c.darkText }}>
        <div className="flex items-center justify-center gap-3 mb-6" aria-hidden>
          <span className="h-px w-16 bg-current opacity-80" />
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
          <span className="h-px w-16 bg-current opacity-80" />
        </div>
        <p className="text-3xl mb-3" style={{ fontFamily: font.names, color: nameColor, fontWeight: preset.titleWeight }}>{names}</p>
        <p className="text-xs opacity-90">{footerText}</p>
      </div>
    </section>
  )
}
