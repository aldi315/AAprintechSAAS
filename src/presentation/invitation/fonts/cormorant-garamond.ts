/**
 * Cormorant Garamond — dipakai beberapa template (Kencana Jawi, Premium).
 * Dideklarasikan sekali di sini: dua deklarasi next/font dengan konfigurasi
 * identik membuat build production Turbopack gagal.
 */
import { Cormorant_Garamond } from 'next/font/google'

export const cormorantGaramond = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
