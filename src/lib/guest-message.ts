/**
 * SHARED LIB — Daftar nama tamu & teks pengantar undangan (aman dipakai di client).
 */
export const MAX_GUESTS_PER_BATCH = 500
export const MAX_MESSAGE = 2000
export const NAME_TAG = '[nama]'
export const LINK_TAG = '[link-undangan]'

/** Satu nama tamu per baris. Nomor telepon yang ikut tertempel dibuang supaya tidak tampil di undangan. */
export function parseGuestLines(text: string): { names: string[]; errors: string[] } {
  const names: string[] = []
  const errors: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw
      .replace(/^\s*\d{1,4}[.)]\s+/, '') // daftar bernomor: "1. Budi"
      .replace(/(^|[\s,;|:-]+)(\+\d|0|62|8)[\d\s().-]{7,}$/, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (!line) continue
    if (line.length > 100) errors.push(`"${line.slice(0, 30)}…" lebih dari 100 huruf`)
    else names.push(line)
  }
  return { names, errors }
}

/** Contoh teks yang bisa dipilih; yang pertama menjadi bawaan. */
export const messagePresets = (hosts: string) => [
  {
    label: 'Umum',
    text: `Kepada Yth.
Bapak/Ibu/Saudara/i
*${NAME_TAG}*

Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di acara kami. Waktu dan tempatnya ada di undangan berikut:

${LINK_TAG}

Kehadiran dan doa Anda sangat berarti bagi kami. Terima kasih.

${hosts}`,
  },
  {
    label: 'Islami',
    text: `Assalamu'alaikum Wr. Wb.

Kepada Yth.
Bapak/Ibu/Saudara/i
*${NAME_TAG}*

Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda untuk hadir di acara kami. Waktu dan tempatnya ada di undangan berikut:

${LINK_TAG}

Merupakan kebahagiaan bagi kami bila Anda berkenan hadir dan mendoakan kami.

Wassalamu'alaikum Wr. Wb.

${hosts}`,
  },
]

export function fillMessage(template: string, name: string, url: string): string {
  const withLink = template.includes(LINK_TAG) ? template : `${template.trimEnd()}\n\n${LINK_TAG}`
  return withLink.split(NAME_TAG).join(name).split(LINK_TAG).join(url)
}

/** Tanpa nomor tujuan: WhatsApp meminta pengguna memilih kontak. */
export const whatsappSendUrl = (text: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`

/** Instagram tidak menerima teks maupun penerima dari luar; yang bisa dibuka hanya halaman pesannya. */
export const INSTAGRAM_DM_URL = 'https://www.instagram.com/direct/new/'

/** Facebook hanya menerima tautan; teksnya tidak bisa diisi dari luar. */
export const facebookShareUrl = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
