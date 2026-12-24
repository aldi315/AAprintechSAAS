import { describe, expect, it } from 'vitest'
import { ownPhoto, sharePhotoUrl } from '@/lib/share-image'

const sample = 'https://images.unsplash.com/photo-1'
const adminSample = 'https://bucket.nextgeneration.id/aaprintech/contoh.jpg'
const mine = 'https://bucket.nextgeneration.id/aaprintech/andi-sinta-1.jpg'
const other = 'https://bucket.nextgeneration.id/aaprintech/andi-sinta-2.jpg'
const config = (cover: string, images: string[] = [], groomImage = '') => ({
  sections: [
    { type: 'gallery_premium', props: { images } },
    { type: 'couple_premium', props: { groomImage } },
    { type: 'cover_premium', props: { title: 'Foto kami', imageUrl: cover, secondImageUrl: sample } },
  ],
})
const template = config(adminSample)

describe('foto pratinjau tautan', () => {
  it('foto contoh dilewati, foto sampul sendiri didahulukan', () => {
    expect(ownPhoto(config(sample), template)).toBeNull()
    expect(ownPhoto(config(adminSample), template)).toBeNull()
    expect(ownPhoto(config(mine, [other]), template)).toBe(mine)
    expect(ownPhoto(config(sample, [other]), template)).toBe(other)
    expect(ownPhoto(config(sample, [other], mine), template)).toBe(mine)
    expect(ownPhoto({}, template, [null, '/uploads/a.jpg'])).toBe('/uploads/a.jpg')
    expect(ownPhoto(config('javascript:alert(1)'), null)).toBeNull()
  })

  it('foto unggahan diperkecil, alamat lain dipakai apa adanya', () => {
    expect(sharePhotoUrl(mine)).toContain(`/_next/image?url=${encodeURIComponent(mine)}&w=1200&q=75`)
    expect(sharePhotoUrl('https://contoh.id/a.jpg')).toBe('https://contoh.id/a.jpg')
  })
})
