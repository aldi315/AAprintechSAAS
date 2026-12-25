'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { siteHost } from '@/lib/site-url'

type Props = {
  groom: string
  bride: string
  guest: string
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function InvitationPreview({ groom, bride, guest }: Props) {
  const reduceMotion = useReducedMotion()
  const g = groom.trim() || 'Raka'
  const b = bride.trim() || 'Ayu'
  const tamu = guest.trim() || 'Budi Santoso'
  const url = `${siteHost()}/invitation/${slugify(g)}-${slugify(b)}?to=${encodeURIComponent(tamu).replace(/%20/g, '+')}`

  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]">
      {/* Bingkai ponsel */}
      <div className="rounded-[2.75rem] bg-[#22180A] p-2.5 shadow-[0_40px_80px_-30px_rgba(58,37,8,0.55)]">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-[#24170A]">
          <div className="flex items-center gap-2 bg-[#1A1006] px-4 pb-2 pt-3">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E0C27A]" />
            <span className="truncate text-[10px] text-[#E0C27A]">{url}</span>
          </div>

          <div className="relative aspect-[9/16]">
            <img
              src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=800&auto=format&fit=crop"
              alt=""
              className="absolute inset-x-0 top-0 h-[58%] w-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-[#24170A]/10 via-[#24170A]/55 to-[#24170A]" />

            <motion.div
              className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-7 text-center"
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[11px] tracking-[0.2em] text-[#E2B21C]">Pernikahan</p>
              <p className="mt-2 text-[2.1rem] font-bold leading-[1.1] tracking-tight text-white break-words max-w-full">
                {g}
                <span className="block text-xl font-semibold text-[#E2B21C]">&amp;</span>
                {b}
              </p>
              <p className="mt-3 text-xs text-[#F1E3BF]">Sabtu, 14 Februari 2027</p>

              <div className="mt-5 w-full border-t border-[#E2B21C]/30 pt-4">
                <p className="text-[11px] text-[#E0C27A]">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                <p className="mt-1 truncate text-lg font-semibold text-white">{tamu}</p>
              </div>

              <span className="mt-4 rounded-full bg-[#E2B21C] px-6 py-2 text-xs font-semibold text-[#24170A]">
                Buka undangan
              </span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Balasan RSVP yang masuk */}
      <motion.div
        className="absolute -right-4 top-24 w-48 rounded-2xl bg-white p-3.5 shadow-[0_18px_40px_-18px_rgba(58,37,8,0.45)] sm:-right-16"
        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 1.2 }}
      >
        <p className="text-[11px] text-[#6B5A40]">RSVP baru</p>
        <p className="mt-0.5 truncate text-sm font-semibold text-[#22180A]">{tamu}</p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#2F6B4F]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2F6B4F]" />
          Hadir, 2 orang
        </p>
      </motion.div>
    </div>
  )
}
