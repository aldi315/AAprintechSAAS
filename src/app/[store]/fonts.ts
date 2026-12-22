import { Cormorant_Garamond } from 'next/font/google'

/** Huruf serif untuk desain Elegan & Minimalis */
export const storeSerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-store-serif',
})
