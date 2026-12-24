/** Kontak WhatsApp admin (murni data, dipakai server dan client). Disimpan Super Admin di SiteSetting. */
import { z } from 'zod'
import { normalizeWhatsapp, waLink } from '@/lib/phone'

export interface WhatsappContact { name: string; number: string }

export const CONTACTS_KEY = 'contact.whatsapp'
export const MAX_CONTACTS = 5

/** Dipakai sebelum Super Admin mengisi pengaturan */
export const DEFAULT_CONTACTS: WhatsappContact[] = [{ name: 'Admin AA Printech', number: '628161122201' }]

export const ContactsSchema = z
  .array(z.object({
    name: z.string().trim().min(2, 'Nama wajib diisi.').max(40, 'Nama maksimal 40 huruf.'),
    number: z.string().transform(normalizeWhatsapp).refine(Boolean, 'Nomor WhatsApp tidak valid. Contoh: 081234567890'),
  }))
  .max(MAX_CONTACTS, `Maksimal ${MAX_CONTACTS} nomor.`)
  .refine((list) => new Set(list.map((c) => c.number)).size === list.length, 'Ada nomor yang sama. Hapus salah satunya.')

/** Daftar kosong yang disimpan = tombol sengaja disembunyikan */
export function parseContacts(value: string | null | undefined): WhatsappContact[] {
  if (!value) return DEFAULT_CONTACTS
  try {
    const parsed = ContactsSchema.safeParse(JSON.parse(value))
    return parsed.success ? parsed.data : DEFAULT_CONTACTS
  } catch {
    return DEFAULT_CONTACTS
  }
}

export const contactLink = (c: WhatsappContact) =>
  `${waLink(c.number)}?text=${encodeURIComponent('Halo Admin AA Printech, saya ingin bertanya tentang undangan digital.')}`
