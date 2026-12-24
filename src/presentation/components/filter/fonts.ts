import { Cormorant_Garamond, Great_Vibes, Jost } from 'next/font/google'

// Dipakai di canvas, jadi yang diperlukan nama keluarganya (style.fontFamily), bukan className
export const scriptFont = Great_Vibes({ subsets: ['latin'], weight: '400' })
export const serifFont = Cormorant_Garamond({ subsets: ['latin'], weight: '600' })
export const sansFont = Jost({ subsets: ['latin'], weight: '500' })
