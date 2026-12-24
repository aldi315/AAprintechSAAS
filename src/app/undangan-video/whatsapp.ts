import { getContacts } from '@/lib/contacts'
import { waLink } from '@/lib/phone'

/** Tautan WhatsApp admin dengan pesan siap kirim; undefined bila admin menyembunyikan semua kontak */
export async function askAdmin(message: string) {
  const [contact] = await getContacts()
  return contact && `${waLink(contact.number)}?text=${encodeURIComponent(message)}`
}
