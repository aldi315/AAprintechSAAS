/** SERVER LIB — Kontak WhatsApp admin (dari SiteSetting). */
import { cache } from 'react'
import { connection } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CONTACTS_KEY, DEFAULT_CONTACTS, parseContacts, type WhatsappContact } from '@/lib/contacts.shared'

export const getContacts = cache(async (): Promise<WhatsappContact[]> => {
  // Dibaca saat halaman dibuka, bukan saat build, supaya nomor baru langsung berlaku
  await connection()
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: CONTACTS_KEY } })
    return parseContacts(row?.value)
  } catch (err) {
    console.error('[contacts] gagal membaca kontak:', err)
    return DEFAULT_CONTACTS
  }
})
