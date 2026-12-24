import { getContacts } from '@/lib/contacts'
import { ContactAdminButton } from './ContactAdminButton'

/**
 * Tombol WhatsApp melayang di kanan bawah; tidak tampil bila Super Admin mengosongkan nomornya.
 * `compact` = ikon saja, supaya tidak menutupi tombol lain di dashboard.
 */
export async function ContactAdmin({ compact }: { compact?: boolean }) {
  const contacts = await getContacts()
  return contacts.length ? <ContactAdminButton contacts={contacts} compact={compact} /> : null
}
