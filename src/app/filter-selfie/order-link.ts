import { getContacts } from '@/lib/contacts'
import { waLink } from '@/lib/phone'
import { siteUrl } from '@/lib/site-url'
import type { StoryFilter } from '@/lib/story-filters'

/** Pembuat tautan WhatsApp untuk memesan satu filter; undefined bila admin menyembunyikan semua kontak */
export async function orderLinks() {
  const [contact] = await getContacts()
  return (f: StoryFilter) => contact && `${waLink(contact.number)}?text=${encodeURIComponent(
    `Halo Admin AA Printech, saya ingin memesan Filter Selfie ${f.name}.\n${siteUrl()}/filter-selfie/${f.slug}`,
  )}`
}
