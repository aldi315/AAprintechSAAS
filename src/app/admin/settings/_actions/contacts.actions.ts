'use server'
/**
 * Server Actions — Nomor WhatsApp admin untuk tombol "Hubungi admin" (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { CONTACTS_KEY, ContactsSchema, type WhatsappContact } from '@/lib/contacts.shared'
import { logActivity } from '@/lib/activity'

export async function saveContactsAction(contacts: WhatsappContact[]): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  const parsed = ContactsSchema.safeParse(contacts)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const row = issue?.path[0]
    return { success: false, error: `${typeof row === 'number' ? `Nomor ke-${row + 1}: ` : ''}${issue?.message ?? 'Data tidak valid.'}` }
  }
  const value = JSON.stringify(parsed.data)
  try {
    await prisma.siteSetting.upsert({ where: { key: CONTACTS_KEY }, create: { key: CONTACTS_KEY, value }, update: { value } })
  } catch (err) {
    console.error('[saveContactsAction]', err)
    return { success: false, error: 'Nomor gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', 'Nomor WhatsApp admin')
  revalidatePath('/', 'layout')
  return { success: true }
}
