'use client'
/**
 * Premium CoupleSection — salam pembuka + profil kedua mempelai. Gaya (preset):
 *  card  : kartu bergaris aksen, foto bulat berhias ornamen
 *  split : foto sudut membulat, nama depan besar (font nama) + nama belakang
 *  arch  : foto lengkung tinggi dengan nama di bawahnya
 *  text  : tanpa foto (tema Faceless) — ilustrasi pasangan opsional + nama & orang tua
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, LeafSpray, FloralCluster, SectionTitle, PSection, Icon, isDark, type PremiumStyle } from './shared'

interface Person {
  fullName: string
  parents: string
  imageUrl: string
  instagram: string
  whatsapp: string
}

function Socials({ s, p, onDark }: { s: PremiumStyle; p: Person; onDark?: boolean }) {
  const ig = p.instagram.replace(/^@/, '').trim()
  const wa = p.whatsapp.replace(/[^\d]/g, '').replace(/^0/, '62')
  if (!ig && !wa) return null
  const style = { backgroundColor: onDark ? 'rgba(255,255,255,0.12)' : `${s.c.primary}1A`, color: onDark ? '#FFFFFF' : s.c.primary, borderRadius: Math.min(s.preset.buttonRadius, 8) }
  return (
    <div className="flex justify-center gap-2 mt-4">
      {ig && <a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${p.fullName}`} className="w-9 h-9 flex items-center justify-center" style={style}>{Icon.instagram}</a>}
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${p.fullName}`} className="w-9 h-9 flex items-center justify-center" style={style}>{Icon.chat}</a>}
    </div>
  )
}

function Img({ url, alt, className = '' }: { url: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className={`w-full h-full object-cover ${className}`} /> : null
}

function CardPerson({ s, p }: { s: PremiumStyle; p: Person }) {
  const { c, font, preset } = s
  return (
    <motion.div
      variants={fadeUp}
      className="relative px-6 pt-10 pb-8 text-center shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] border-t-2 border-b-[3px]"
      style={{ backgroundColor: c.surface === c.primary ? '#FFFFFF' : c.surface, borderColor: c.primary, borderRadius: preset.radius }}
    >
      <div className="relative w-52 h-52 mx-auto mb-6">
        {preset.ornament === 'leaf' && <>
          <LeafSpray className="absolute -left-6 top-6 w-16 h-28 -rotate-12 z-10" />
          <LeafSpray className="absolute -right-5 bottom-0 w-14 h-24 rotate-[160deg] z-10" />
        </>}
        {preset.ornament === 'floral' && <FloralCluster color={c.primary} className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-44 h-auto z-10" />}
        <div className="absolute inset-0 rounded-full border-2" style={{ borderColor: c.primary }} />
        <div className="absolute inset-2 rounded-full overflow-hidden" style={{ backgroundColor: `${c.primary}22` }}>
          <Img url={p.imageUrl} alt={p.fullName} />
        </div>
      </div>
      <h3 className="flex items-center justify-center gap-3 text-[26px] leading-tight mb-3" style={{ fontFamily: font.names, color: c.primary, fontWeight: preset.titleWeight }}>
        <span className="h-px w-5 shrink-0" style={{ backgroundColor: c.primary }} />
        {p.fullName}
        <span className="h-px w-5 shrink-0" style={{ backgroundColor: c.primary }} />
      </h3>
      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: '#4A4A4A' }}>{p.parents}</p>
      <Socials s={s} p={p} />
    </motion.div>
  )
}

function SplitPerson({ s, p, flip }: { s: PremiumStyle; p: Person; flip?: boolean }) {
  const { c, font, preset } = s
  const [first, ...rest] = p.fullName.trim().split(/\s+/)
  return (
    <motion.div variants={fadeUp} className="text-center">
      <div className={`relative w-60 aspect-[3/4] mx-auto mb-6 ${flip ? 'rotate-[2deg]' : '-rotate-[2deg]'}`}>
        <div className="absolute inset-0 translate-x-3 translate-y-3" style={{ backgroundColor: `${c.primary}55`, borderRadius: preset.radius * 3 }} />
        <div className="relative w-full h-full overflow-hidden shadow-lg" style={{ borderRadius: preset.radius * 3, backgroundColor: `${c.primary}22` }}>
          <Img url={p.imageUrl} alt={p.fullName} />
        </div>
      </div>
      <h3 className="text-[46px] leading-none" style={{ fontFamily: font.names, color: c.primary, fontWeight: preset.titleWeight }}>{first}</h3>
      {rest.length > 0 && <p className="text-[24px] mt-1" style={{ fontFamily: font.title, color: c.heading }}>{rest.join(' ')}</p>}
      <p className="text-sm leading-relaxed whitespace-pre-line mt-3">{p.parents}</p>
      <Socials s={s} p={p} onDark={isDark(c.bg)} />
    </motion.div>
  )
}

function ArchPerson({ s, p }: { s: PremiumStyle; p: Person }) {
  const { c, font, preset } = s
  return (
    <motion.div variants={fadeUp} className="text-center">
      <div className="relative w-56 aspect-[3/4.4] mx-auto mb-6 rounded-t-full overflow-hidden border-[6px]" style={{ borderColor: c.surface === c.bg ? '#FFFFFF' : c.surface }}>
        <div className="absolute inset-0" style={{ backgroundColor: `${c.primary}22` }} />
        <Img url={p.imageUrl} alt={p.fullName} className="relative" />
      </div>
      <h3 className={`text-[30px] leading-tight ${preset.uppercaseNames ? 'uppercase' : ''}`} style={{ fontFamily: font.names, color: c.primary, fontWeight: preset.titleWeight }}>{p.fullName}</h3>
      <span className="block h-px w-16 mx-auto my-3" style={{ backgroundColor: c.primary }} />
      <p className="text-sm leading-relaxed whitespace-pre-line">{p.parents}</p>
      <Socials s={s} p={p} onDark={isDark(c.bg)} />
    </motion.div>
  )
}

function TextPerson({ s, p }: { s: PremiumStyle; p: Person }) {
  const { c, font, preset } = s
  return (
    <motion.div variants={fadeUp} className="text-center">
      <h3 className={`text-[32px] leading-tight ${preset.uppercaseNames ? 'uppercase' : ''}`} style={{ fontFamily: font.names, color: c.primary, fontWeight: preset.titleWeight }}>{p.fullName}</h3>
      <span className="block h-px w-16 mx-auto my-3" style={{ backgroundColor: c.primary }} />
      <p className="text-sm leading-relaxed whitespace-pre-line">{p.parents}</p>
      <Socials s={s} p={p} onDark={isDark(c.bg)} />
    </motion.div>
  )
}

export function CoupleSection({ data, props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const salam = (props.salam as string) ?? "Assalamu'alaikum Warahmatullahi Wabarakatuh"
  const intro = (props.intro as string) || ''
  const titleTop = (props.titleTop as string) ?? ''
  const title = (props.title as string) ?? ''

  const groom: Person = {
    fullName: (props.groomFullName as string) || data.groomName,
    parents: (props.groomParents as string) || '',
    imageUrl: (props.groomImage as string) || '',
    instagram: (props.groomInstagram as string) || '',
    whatsapp: (props.groomWhatsapp as string) || '',
  }
  const bride: Person = {
    fullName: (props.brideFullName as string) || data.brideName,
    parents: (props.brideParents as string) || '',
    imageUrl: (props.brideImage as string) || '',
    instagram: (props.brideInstagram as string) || '',
    whatsapp: (props.brideWhatsapp as string) || '',
  }

  // Acara satu orang (ulang tahun, khitan, aqiqah, …): hanya profil utama
  const single = !bride.fullName.trim()
  const amp = <motion.p variants={fadeUp} className="text-center text-5xl my-2" style={{ fontFamily: font.names, color: c.primary }}>&amp;</motion.p>

  return (
    <PSection s={s} dataPm="couple" className="pt-20">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        {salam && <motion.p variants={fadeUp} className="text-center text-[22px] mb-4" style={{ fontFamily: font.eyebrow, color: c.primary }}>{salam}</motion.p>}
        {intro && <motion.p variants={fadeUp} className="text-center text-sm leading-relaxed mb-12 whitespace-pre-line">{intro}</motion.p>}
        {title && <motion.div variants={fadeUp}><SectionTitle s={s} top={titleTop} bottom={title} ornament={false} /></motion.div>}

        {preset.couple === 'card' && (
          <div className="space-y-10">
            <CardPerson s={s} p={groom} />
            {!single && <CardPerson s={s} p={bride} />}
          </div>
        )}
        {preset.couple === 'split' && (
          <div className="space-y-6">
            <SplitPerson s={s} p={groom} />
            {!single && <>{amp}<SplitPerson s={s} p={bride} flip /></>}
          </div>
        )}
        {preset.couple === 'arch' && (
          <div className="space-y-6">
            <ArchPerson s={s} p={groom} />
            {!single && <>{amp}<ArchPerson s={s} p={bride} /></>}
          </div>
        )}
        {preset.couple === 'text' && (
          <div className="space-y-6">
            {preset.art?.coupleArt && (
              <motion.img variants={fadeUp} src={preset.art.coupleArt.src} alt="" className="mx-auto h-auto mb-4" style={{ width: preset.art.coupleArt.width ?? '240px' }} />
            )}
            <TextPerson s={s} p={groom} />
            {!single && <>{amp}<TextPerson s={s} p={bride} /></>}
          </div>
        )}
      </FadeInView>
    </PSection>
  )
}
