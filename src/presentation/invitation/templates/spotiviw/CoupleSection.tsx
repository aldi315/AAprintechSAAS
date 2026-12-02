'use client'
/**
 * Spotiviw CoupleSection — kartu "Favorite couple" bergaya playlist pilihan,
 * kalimat pembuka, lalu dua kartu "artis" bergradasi berisi foto bulat,
 * tombol Instagram, nama lengkap dan nama orang tua.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, Icon, SpotiviwSection, SV_GRADIENTS, SV_MUTED } from './shared'

function igUrl(handle: string) {
  if (!handle) return ''
  if (/^https?:\/\//i.test(handle)) return handle
  return `https://instagram.com/${handle.replace(/^@/, '')}`
}

function ArtistCard({
  name,
  parents,
  image,
  instagram,
  gradient,
  label,
}: {
  name: string
  parents: string
  image: string
  instagram: string
  gradient: string
  label: string
}) {
  const ig = igUrl(instagram)
  return (
    <motion.article variants={fadeUp} className="relative overflow-hidden rounded-2xl p-6 pb-7" style={{ background: gradient }}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{label}</p>
      <div className="relative mx-auto mt-4 aspect-square w-3/4">
        <div className="absolute inset-0 overflow-hidden rounded-full bg-white/10 bg-cover bg-center shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]" style={{ backgroundImage: image ? `url(${image})` : undefined }} />
        {ig && (
          <a
            href={ig}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute -right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur"
          >
            <Icon.instagram className="size-3.5" />
            Instagram
          </a>
        )}
      </div>
      <h3 className="mt-6 text-[1.7rem] font-extrabold leading-tight tracking-tight text-white">{name}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/75">{parents}</p>
    </motion.article>
  )
}

export function CoupleSection({ data, props }: SectionComponentProps) {
  const { bgColor, textColor } = getColors(props)
  const intro =
    (props.intro as string) ||
    'Dengan memohon Ridho, Rahmat, dan Berkah Allah SWT, kami bermaksud untuk mengundang Saudara/i dalam acara pernikahan yang kami selenggarakan.'
  const featureTitle = (props.featureTitle as string) || 'Favorite couple'
  const featureImage = (props.featureImage as string) || data.coverImage || data.gallery[0]?.url || ''
  const salam = (props.salam as string) || ''

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="couple">
      <FadeInView variants={staggerContainer} className="space-y-6">
        {/* Kartu fitur */}
        <motion.div
          variants={fadeUp}
          className="relative flex aspect-[4/3] overflow-hidden rounded-2xl"
          style={{ background: SV_GRADIENTS[1] }}
        >
          {featureImage && (
            <div
              className="absolute inset-y-0 right-0 w-[62%] bg-cover bg-center"
              style={{ backgroundImage: `url(${featureImage})`, maskImage: 'linear-gradient(90deg, transparent 0%, #000 35%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 35%)' }}
            />
          )}
          <p className="relative z-10 mt-auto p-6 text-[2rem] font-extrabold leading-[1.05] tracking-tight text-white">
            {featureTitle.split(' ').map((w, i) => (
              <span key={i} className="block">{w}</span>
            ))}
          </p>
        </motion.div>

        {salam && <motion.p variants={fadeUp} className="text-center text-sm font-semibold">{salam}</motion.p>}
        <motion.p variants={fadeUp} className="text-center text-sm leading-relaxed" style={{ color: SV_MUTED }}>{intro}</motion.p>

        <ArtistCard
          label={(props.brideLabel as string) || 'The Bride'}
          name={(props.brideFullName as string) || data.brideName}
          parents={(props.brideParents as string) || ''}
          image={(props.brideImage as string) || ''}
          instagram={(props.brideInstagram as string) || ''}
          gradient={SV_GRADIENTS[0]}
        />
        <ArtistCard
          label={(props.groomLabel as string) || 'The Groom'}
          name={(props.groomFullName as string) || data.groomName}
          parents={(props.groomParents as string) || ''}
          image={(props.groomImage as string) || ''}
          instagram={(props.groomInstagram as string) || ''}
          gradient={SV_GRADIENTS[1]}
        />
      </FadeInView>
    </SpotiviwSection>
  )
}
