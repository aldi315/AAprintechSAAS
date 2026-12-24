/**
 * SERVER LIB — Daftar RSVP sebagai file Excel atau PDF.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { RsvpListItem } from '@/application/queries/guest.queries'

export const RSVP_FILTERS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'ATTENDING', label: 'Hadir' },
  { key: 'NOT_ATTENDING', label: 'Tidak Hadir' },
  { key: 'MAYBE', label: 'Mungkin' },
] as const

const statusLabel = (key: string) => RSVP_FILTERS.find((f) => f.key === key)?.label ?? key

export const rsvpDate = (iso: string, timeZone: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone })

interface ExportInput {
  items: RsvpListItem[]
  /** Nama acara, atau saringan yang dipakai */
  subtitle: string
}

/** Kolom Undangan hanya berguna bila isinya lebih dari satu undangan */
const manyWeddings = (items: RsvpListItem[]) => new Set(items.map((r) => r.weddingSlug)).size > 1

const summary = (items: RsvpListItem[]) => {
  const count = (key: string) => items.filter((r) => r.attendance === key).length
  const people = items.filter((r) => r.attendance === 'ATTENDING').reduce((sum, r) => sum + r.totalGuest, 0)
  return `Hadir: ${count('ATTENDING')} tamu (${people} orang)   Tidak hadir: ${count('NOT_ATTENDING')}   Mungkin: ${count('MAYBE')}   Total: ${items.length}`
}

export async function rsvpToExcel({ items, subtitle }: ExportInput): Promise<Buffer> {
  const { default: writeExcelFile } = await import('write-excel-file/node')
  const many = manyWeddings(items)
  const head = ['No', 'Nama Tamu', 'Status', 'Jumlah Orang', ...(many ? ['Undangan'] : []), 'Ucapan', 'Tanggal']
  // Nama & ucapan ditulis sebagai teks (type String), jadi isian seperti "=1+1" tidak dijalankan Excel
  const text = (value: string) => ({ type: String, value, alignVertical: 'top' as const, wrap: true })
  return writeExcelFile(
    [
      [{ type: String, value: 'Daftar RSVP', fontWeight: 'bold', fontSize: 16 }],
      [{ type: String, value: subtitle }],
      [{ type: String, value: summary(items) }],
      [],
      head.map((value) => ({ type: String, value, fontWeight: 'bold' as const, backgroundColor: '#F2E3B3' })),
      ...items.map((r, i) => [
        { type: Number, value: i + 1, alignVertical: 'top' as const },
        text(r.guestName),
        text(statusLabel(r.attendance)),
        { type: Number, value: r.totalGuest, alignVertical: 'top' as const },
        ...(many ? [text(r.weddingTitle)] : []),
        text(r.message),
        text(rsvpDate(r.createdAt, r.timezone)),
      ]),
    ],
    { sheet: 'RSVP', stickyRowsCount: 5, columns: [{ width: 6 }, { width: 30 }, { width: 14 }, { width: 14 }, ...(many ? [{ width: 28 }] : []), { width: 60 }, { width: 14 }] },
  ).toBuffer()
}

/** Font PDF hanya memuat huruf Latin; emoji dan aksara lain dibuang supaya tidak menjadi kotak kosong. */
export function latinOnly(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[^\n\u0020-\u007E\u00A1-\u017F\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/gu, '')
    .replace(/[^\S\n]+/g, ' ')
    .trim()
}

let fontBase64: Promise<string> | undefined
const loadFont = () =>
  (fontBase64 ??= readFile(path.join(process.cwd(), 'src/assets/fonts/Geist-Regular.ttf'), 'base64').catch((err) => {
    fontBase64 = undefined
    throw err
  }))

export async function rsvpToPdf({ items, subtitle }: ExportInput): Promise<Buffer> {
  const [{ jsPDF }, { autoTable }, font] = await Promise.all([import('jspdf'), import('jspdf-autotable'), loadFont()])
  const many = manyWeddings(items)
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: many ? 'landscape' : 'portrait', compress: true })
  doc.addFileToVFS('Geist.ttf', font)
  doc.addFont('Geist.ttf', 'Geist', 'normal')
  doc.setFont('Geist', 'normal')

  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  doc.setFontSize(18).text('Daftar RSVP', 14, 18)
  doc.setFontSize(10).setTextColor(80)
  const lines: string[] = doc.splitTextToSize(`${latinOnly(subtitle)}\n${summary(items)}`, width - 28)
  doc.text(lines, 14, 25)

  autoTable(doc, {
    startY: 25 + lines.length * 4.5 + 2,
    margin: { left: 14, right: 14, bottom: 16 },
    head: [['No', 'Nama Tamu', 'Status', 'Jumlah', ...(many ? ['Undangan'] : []), 'Ucapan', 'Tanggal']],
    body: items.map((r, i) => {
      const wish = latinOnly(r.message)
      return [
        i + 1,
        latinOnly(r.guestName) || '(lihat file Excel)',
        statusLabel(r.attendance),
        `${r.totalGuest} orang`,
        ...(many ? [latinOnly(r.weddingTitle)] : []),
        wish || (r.message.trim() ? '(lihat file Excel)' : '-'),
        rsvpDate(r.createdAt, r.timezone),
      ]
    }),
    rowPageBreak: 'avoid',
    styles: { font: 'Geist', fontStyle: 'normal', fontSize: 9, cellPadding: 2, overflow: 'linebreak', valign: 'top', textColor: 30, lineColor: 210, lineWidth: 0.1 },
    headStyles: { font: 'Geist', fontStyle: 'normal', fillColor: [58, 37, 8], textColor: 255 },
    alternateRowStyles: { fillColor: [250, 247, 238] },
    columnStyles: { 0: { cellWidth: 11 }, 1: { cellWidth: 42 }, 2: { cellWidth: 22 }, 3: { cellWidth: 18 }, ...(many ? { 4: { cellWidth: 42 } } : {}), [many ? 6 : 5]: { cellWidth: 24 } },
  })

  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p).setFont('Geist', 'normal').setFontSize(8).setTextColor(110)
    doc.text(`Halaman ${p} dari ${pages}`, width - 14, height - 8, { align: 'right' })
  }
  return Buffer.from(doc.output('arraybuffer'))
}
