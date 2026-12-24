import { getContacts } from '@/lib/contacts'
import { ContactAdminButton } from './ContactAdminButton'

/**
 * Tombol WhatsApp melayang di kanan bawah dashboard pelanggan & reseller.
 * Tidak tampil bila Super Admin mengosongkan nomornya. Ikon saja, supaya tidak menutupi tombol lain.
 */
export async function ContactAdmin() {
  const contacts = await getContacts()
  return contacts.length ? <ContactAdminButton contacts={contacts} /> : null
}
