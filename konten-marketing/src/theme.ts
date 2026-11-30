/**
 * Token visual Nikahflix — disalin dari
 * src/presentation/invitation/templates/nikahflix/shared.tsx agar video
 * konsisten dengan template undangan di aaprintech.com.
 */
import { loadFont as loadBebas } from '@remotion/google-fonts/BebasNeue'
import { loadFont as loadLato } from '@remotion/google-fonts/Lato'

export const { fontFamily: DISPLAY_FONT } = loadBebas('normal', { weights: ['400'], subsets: ['latin'] })
export const { fontFamily: BODY_FONT } = loadLato('normal', { weights: ['400', '700', '900'], subsets: ['latin'] })

export const NF_RED = '#E50914'
export const NF_RED_DARK = '#B20710'
export const NF_BG = '#000000'
export const NF_SURFACE = '#141414'
export const NF_TEXT = '#FFFFFF'
export const NF_MUTED = '#A3A3A3'
export const NF_GOLD = '#F5A623'
export const NF_GREEN = '#46D369'

export const DOMAIN = 'aaprintech.com'
export const SAMPLE_SUBDOMAIN = `raka-ayu.${DOMAIN}`

export const COUPLE = {
  groom: 'Raka',
  bride: 'Ayu',
  dateLabel: '12 Desember 2026',
  dateLabelEn: '12 December 2026',
  year: 2026,
}

const IMG = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`

/** Foto contoh yang sama dengan default template Nikahflix */
export const IMAGES = {
  banner: IMG('1519741497674-611481863552', 1400),
  featured: IMG('1522673607200-164d1b6ce486', 900),
  groom: IMG('1507003211169-0a1dd7228f2d', 600),
  bride: IMG('1494790108377-be9c29b29330', 600),
  venue: IMG('1465495976277-4387d4b0b4c6', 900),
  story: [
    IMG('1529636798458-92182e662485', 600),
    IMG('1537633552985-df8429e8048b', 600),
    IMG('1606800052052-a08af7148866', 600),
  ],
  closing: IMG('1511285560929-80b456fea0bc', 1400),
}
