/**
 * Premium family — semua font Google yang dipakai preset Premium 01–19.
 * next/font wajib dideklarasikan statis di level modul; browser hanya mengunduh
 * file font yang benar-benar dipakai oleh teks yang dirender.
 */
import {
  Elsie, Elsie_Swash_Caps, El_Messiri, Nunito, Imperial_Script, Raleway, Cormorant, Cormorant_Upright,
  Josefin_Sans, Inria_Serif, Oleo_Script_Swash_Caps, Lora, Italiana, Abhaya_Libre,
  Poltawski_Nowy, Playfair_Display, Bodoni_Moda, Great_Vibes, Nunito_Sans, Fleur_De_Leah, Abril_Fatface,
  Questrial, DM_Serif_Display, Old_Standard_TT, Kaushan_Script, Barlow_Condensed, Grey_Qo, Roboto_Condensed,
  Philosopher, Tenor_Sans, Antic_Didone, Montserrat, Alegreya, Prata, Poppins,
  Englebert, Grandstander, Cinzel, Chonburi, Niconne, Corinthia,
  Play, Mr_Dafoe, Laila, Jost, Hind, Inter, Barlow, Berkshire_Swash, Belleza, Luxurious_Script, Inria_Sans, Oranienbaum,
} from 'next/font/google'
import { cormorantGaramond } from '@/presentation/invitation/fonts/cormorant-garamond'

const elsie = Elsie({ subsets: ['latin'], weight: ['400', '900'], display: 'swap' })
const elsieSwash = Elsie_Swash_Caps({ subsets: ['latin'], weight: ['400', '900'], display: 'swap' })
const messiri = El_Messiri({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' })
const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap' })
const imperial = Imperial_Script({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const raleway = Raleway({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' })
const cormorant = Cormorant({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
const cormorantUpright = Cormorant_Upright({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })
const josefin = Josefin_Sans({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const inriaSerif = Inria_Serif({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const oleo = Oleo_Script_Swash_Caps({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const lora = Lora({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
const italiana = Italiana({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const abhaya = Abhaya_Libre({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap' })
const poltawski = Poltawski_Nowy({ subsets: ['latin'], weight: ['400', '600', '700'], style: ['normal', 'italic'], display: 'swap' })
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '600', '700'], style: ['normal', 'italic'], display: 'swap' })
const bodoni = Bodoni_Moda({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const nunitoSans = Nunito_Sans({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap' })
const fleur = Fleur_De_Leah({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const abril = Abril_Fatface({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const questrial = Questrial({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const dmSerif = DM_Serif_Display({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const oldStandard = Old_Standard_TT({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const kaushan = Kaushan_Script({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })
const greyQo = Grey_Qo({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const robotoCondensed = Roboto_Condensed({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' })

// Tambahan untuk Luxury 01–16 & TOP #1
const philosopher = Philosopher({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const tenorSans = Tenor_Sans({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const anticDidone = Antic_Didone({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })
const alegreya = Alegreya({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' })
// Tema Adat
const prata = Prata({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })
// Tema acara (ulang tahun, khitan, aqiqah, bridal shower)
const englebert = Englebert({ subsets: ['latin'], weight: '400', display: 'swap' })
const grandstander = Grandstander({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const chonburi = Chonburi({ subsets: ['latin'], weight: '400', display: 'swap' })
const niconne = Niconne({ subsets: ['latin'], weight: '400', display: 'swap' })
const corinthia = Corinthia({ subsets: ['latin'], weight: '400', display: 'swap' })
// Tema acara umum (seminar, rapat, kajian, wisuda, …). preload mati: hanya diunduh saat dipakai
const play = Play({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', preload: false })
const dafoe = Mr_Dafoe({ subsets: ['latin'], weight: '400', display: 'swap', preload: false })
const laila = Laila({ subsets: ['latin'], weight: ['400', '600'], display: 'swap', preload: false })
const jost = Jost({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', preload: false })
const hind = Hind({ subsets: ['latin'], weight: ['400', '600'], display: 'swap', preload: false })
const inter = Inter({ subsets: ['latin'], weight: ['400', '600'], display: 'swap', preload: false })
const barlowSans = Barlow({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap', preload: false })
const berkshire = Berkshire_Swash({ subsets: ['latin'], weight: '400', display: 'swap', preload: false })
const belleza = Belleza({ subsets: ['latin'], weight: '400', display: 'swap', preload: false })
const luxurious = Luxurious_Script({ subsets: ['latin'], weight: '400', display: 'swap', preload: false })
const inriaSans = Inria_Sans({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', preload: false })
const oranienbaum = Oranienbaum({ subsets: ['latin'], weight: '400', display: 'swap', preload: false })

const f = (font: { style: { fontFamily: string } }, fallback: string) => `${font.style.fontFamily}, ${fallback}`
const SERIF = 'Georgia, serif'
const SANS = 'system-ui, sans-serif'
const SCRIPT = 'cursive'

export const PREMIUM_FONTS = {
  elsie: f(elsie, SERIF),
  elsieSwash: f(elsieSwash, SERIF),
  messiri: f(messiri, SERIF),
  nunito: f(nunito, SANS),
  imperial: f(imperial, SCRIPT),
  raleway: f(raleway, SANS),
  cormorant: f(cormorant, SERIF),
  cormorantUpright: f(cormorantUpright, SERIF),
  cormorantGaramond: f(cormorantGaramond, SERIF),
  josefin: f(josefin, SANS),
  inriaSerif: f(inriaSerif, SERIF),
  oleo: f(oleo, SCRIPT),
  lora: f(lora, SERIF),
  italiana: f(italiana, SERIF),
  abhaya: f(abhaya, SERIF),
  poltawski: f(poltawski, SERIF),
  playfair: f(playfair, SERIF),
  bodoni: f(bodoni, SERIF),
  greatVibes: f(greatVibes, SCRIPT),
  nunitoSans: f(nunitoSans, SANS),
  fleur: f(fleur, SCRIPT),
  abril: f(abril, SERIF),
  questrial: f(questrial, SANS),
  dmSerif: f(dmSerif, SERIF),
  oldStandard: f(oldStandard, SERIF),
  kaushan: f(kaushan, SCRIPT),
  barlow: f(barlow, SANS),
  greyQo: f(greyQo, SCRIPT),
  robotoCondensed: f(robotoCondensed, SANS),
  philosopher: f(philosopher, SERIF),
  tenorSans: f(tenorSans, SANS),
  anticDidone: f(anticDidone, SERIF),
  montserrat: f(montserrat, SANS),
  alegreya: f(alegreya, SERIF),
  prata: f(prata, SERIF),
  poppins: f(poppins, SANS),
  englebert: f(englebert, SANS),
  grandstander: f(grandstander, SANS),
  cinzel: f(cinzel, SERIF),
  chonburi: f(chonburi, SERIF),
  niconne: f(niconne, SCRIPT),
  corinthia: f(corinthia, SCRIPT),
  play: f(play, SANS),
  dafoe: f(dafoe, SCRIPT),
  laila: f(laila, SERIF),
  jost: f(jost, SANS),
  hind: f(hind, SANS),
  inter: f(inter, SANS),
  barlowSans: f(barlowSans, SANS),
  berkshire: f(berkshire, SERIF),
  belleza: f(belleza, SANS),
  luxurious: f(luxurious, SCRIPT),
  inriaSans: f(inriaSans, SANS),
  oranienbaum: f(oranienbaum, SERIF),
  times: '"Times New Roman", Times, serif',
} as const

export type PremiumFontKey = keyof typeof PREMIUM_FONTS
