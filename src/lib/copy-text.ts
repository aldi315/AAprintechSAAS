/**
 * Menyalin saat itu juga, sebelum tab Facebook/Instagram terbuka. Clipboard API berjalan belakangan
 * dan ditolak browser bila halaman ini sudah kehilangan fokus, jadi hanya dipakai sebagai cadangan.
 */
export async function copyText(text: string): Promise<void> {
  const active = document.activeElement as HTMLElement | null
  const area = document.createElement('textarea')
  area.value = text
  area.readOnly = true
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
  document.body.appendChild(area)
  area.select()
  area.setSelectionRange(0, text.length)
  const copied = document.execCommand('copy')
  area.remove()
  active?.focus({ preventScroll: true })
  if (!copied) await navigator.clipboard.writeText(text)
}
