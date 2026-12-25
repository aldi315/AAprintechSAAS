/**
 * Isi video status undangan digital. Angka diambil dari halaman undangan.aaprintech.com
 * (25 Desember 2026); perbarui di sini bila harga atau jumlah template berubah.
 */
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans'
import { staticFile } from 'remotion'

export const { fontFamily: FONT } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] })

export const SITE = 'undangan.aaprintech.com'
export const TEMPLATE_COUNT = 151
export const PRICE_FROM = 30000
export const PRICE_QR = 20000
export const PRICE_SELFIE = 20000
export const GUEST = 'Budi Santoso'

export const C = {
  dark: '#2E1D08',
  brown: '#3A2508',
  body: '#5A4A33',
  gold: '#E2B21C',
  goldDark: '#A6720F',
  cream: '#FFFBEF',
  sand: '#FFE7A8',
  soft: '#F1E3BF',
  green: '#2F6B4F',
}

export const shot = (name: string) => staticFile(`undangan/${name}.jpg`)

/** Sampul untuk dinding template, per kolom */
export const WALL = [
  ['adat-jawa', 'floral-05', 'aqiqah-01', 'luxury-01', 'engagement-01', 'faceless-05'],
  ['adat-minang', 'faceless-01', 'khitanan-01', 'premium-01', 'adat-bali', 'floral-07'],
  ['elegant-01', 'adat-sunda', 'birthday-01', 'floral-01', 'luxury-01', 'adat-jawa'],
].map((column) => column.map((slug) => shot(`${slug}-cover`)))
