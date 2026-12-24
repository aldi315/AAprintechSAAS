import { describe, expect, it } from 'vitest'
import { contactLink, ContactsSchema, DEFAULT_CONTACTS, parseContacts } from '@/lib/contacts.shared'

describe('kontak WhatsApp admin', () => {
  it('nomor dirapikan, yang salah atau kembar ditolak', () => {
    const two = ContactsSchema.parse([{ name: ' Penjualan ', number: '0812-3456-7890' }, { name: 'Teknis', number: '+62 813 1111 2222' }])
    expect(two).toEqual([{ name: 'Penjualan', number: '6281234567890' }, { name: 'Teknis', number: '6281311112222' }])
    expect(contactLink(two[0])).toMatch(/^https:\/\/wa\.me\/6281234567890\?text=Halo/)
    expect(ContactsSchema.safeParse([{ name: 'Admin', number: '123' }]).success).toBe(false)
    expect(ContactsSchema.safeParse([{ name: 'Satu', number: '081234567890' }, { name: 'Dua', number: '6281234567890' }]).success).toBe(false)
  })
  it('belum diisi atau rusak = nomor bawaan; sengaja dikosongkan = tombol hilang', () => {
    expect(parseContacts(null)).toBe(DEFAULT_CONTACTS)
    expect(parseContacts('rusak')).toBe(DEFAULT_CONTACTS)
    expect(parseContacts('[]')).toEqual([])
  })
})
