/**
 * Nomor WhatsApp Indonesia: 08xx / +62xx / 62xx → 62xx (format wa.me).
 * Mengembalikan '' bila tidak valid.
 */
export function normalizeWhatsapp(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return ''
  const n = digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('8') ? `62${digits}` : digits
  return /^628\d{7,12}$/.test(n) ? n : ''
}

/** 6281234567890 → +62 812-3456-7890 */
export function formatWhatsapp(n: string): string {
  const local = n.replace(/^62/, '')
  const parts = [local.slice(0, 3), local.slice(3, 7), local.slice(7)].filter(Boolean)
  return `+62 ${parts.join('-')}`
}

export const waLink = (n: string) => `https://wa.me/${n}`
