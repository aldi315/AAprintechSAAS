/** Pilihan pengerjaan undangan: dibuat sendiri di dashboard, atau dikerjakan admin. */
import Link from 'next/link'
import { Check, ChevronDown, MessageCircle, PencilLine } from 'lucide-react'
import { getContacts } from '@/lib/contacts'
import type { WhatsappContact } from '@/lib/contacts.shared'
import { formatWhatsapp, waLink } from '@/lib/phone'
import { AdminFigure, CoupleFigure, PhoneFigure } from './WorkModeFigures'

const buttonClass =
  'inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-7 py-3.5 font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] transition hover:brightness-105 sm:w-auto'

const orderLink = (c: WhatsappContact) =>
  `${waLink(c.number)}?text=${encodeURIComponent('Halo Admin AA Printech, saya ingin memesan undangan digital yang dibuatkan.')}`

const Tag = ({ children }: { children: string }) => (
  <span className="inline-block rounded-full bg-[#FFFBEE] px-3 py-1 text-sm font-semibold text-[#6B4310]">{children}</span>
)

/** Satu langkah; tanpa nomor berarti hasil akhirnya */
function Step({ n, title, note }: { n?: number; title: string; note?: string }) {
  return (
    <div className="flex w-fit max-w-full items-start gap-2.5 rounded-[1.25rem] bg-[#3A2508] py-1.5 pl-1.5 pr-4 text-white">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${n ? 'bg-[#E2B21C] text-[#24170A]' : 'bg-[#2F6B4F] text-white'}`}>
        {n ?? <Check className="h-4 w-4" aria-hidden="true" />}
      </span>
      <span className="pt-0.5">
        <span className="block font-semibold leading-6">{title}</span>
        {note && <span className="block pb-1 text-sm leading-snug text-[#F1E3BF]">{note}</span>}
      </span>
    </div>
  )
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 60 34" className={`mx-auto h-8 w-14 ${flip ? '-scale-x-100' : ''}`} aria-hidden="true">
    <path d="M4 4 q34 0 44 22 M50 12 l-1 16 l-14 -6" fill="none" stroke="#7A4E1A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function Flow({ you, admin }: { you: React.ReactNode; admin: React.ReactNode }) {
  return (
    <div className="relative isolate flex flex-1 flex-col justify-between py-6 sm:px-6 sm:py-8">
      <div className="absolute inset-x-0 inset-y-0 -z-10 rounded-[2.5rem] bg-[#EBCB62] sm:rounded-[50%/42%]" aria-hidden="true" />
      <div className="flex items-center gap-2 px-3 sm:gap-4">
        <CoupleFigure className="w-20 shrink-0 sm:w-28" />
        <div className="min-w-0 space-y-2"><Tag>Anda</Tag>{you}</div>
      </div>
      <Arrow />
      <div className="flex items-center justify-end gap-2 px-3 sm:gap-4">
        <div className="min-w-0 space-y-2"><Tag>Admin</Tag>{admin}</div>
        <AdminFigure className="w-24 shrink-0 sm:w-32" />
      </div>
      <Arrow flip />
      <div className="flex items-center justify-center gap-2 px-3 sm:gap-4">
        <PhoneFigure className="w-20 shrink-0 sm:w-24" />
        <Step title="Undangan siap dibagikan" />
      </div>
    </div>
  )
}

function Mode({ flow, title, points, action }: { flow: React.ReactNode; title: string; points: string[]; action: React.ReactNode }) {
  return (
    <li className="flex flex-col rounded-[1.75rem] bg-white p-4 shadow-[0_24px_60px_-30px_rgba(58,37,8,0.45)] ring-1 ring-[#3A2508]/10 sm:p-8">
      {flow}
      <h3 className="mt-7 text-center text-2xl font-bold tracking-tight text-[#22180A]">{title}</h3>
      <ul className="mt-4 space-y-2.5 px-1 lg:min-h-[10.5rem]">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3 leading-relaxed text-[#5A4A33]">
            <Check className="mt-1 h-4 w-4 shrink-0 text-[#A6720F]" aria-hidden="true" />{point}
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-[#3A2508]/10 pt-6 text-center">{action}</div>
    </li>
  )
}

/** Satu nomor langsung membuka WhatsApp; lebih dari satu, pengunjung memilih adminnya */
function OrderButton({ contacts }: { contacts: WhatsappContact[] }) {
  if (contacts.length === 1) {
    return <a href={orderLink(contacts[0])} target="_blank" rel="noopener noreferrer" className={buttonClass}><MessageCircle className="h-5 w-5" aria-hidden="true" />Pesan lewat WhatsApp</a>
  }
  return (
    <details className="group">
      <summary className={`${buttonClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
        <MessageCircle className="h-5 w-5" aria-hidden="true" />Pesan lewat WhatsApp<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="mx-auto mt-3 max-w-sm divide-y divide-[#3A2508]/10 overflow-hidden rounded-2xl text-left ring-1 ring-[#3A2508]/15">
        {contacts.map((c) => (
          <li key={c.number}>
            <a href={orderLink(c)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FFF9EC]">
              <span className="font-semibold text-[#22180A]">{c.name}</span>
              <span className="text-sm tabular-nums text-[#6B5A40]">{formatWhatsapp(c.number)}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

export async function WorkModes() {
  const contacts = await getContacts()

  return (
    <section id="mode-pengerjaan" className="scroll-mt-16 bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-balance text-center text-3xl font-bold leading-[1.1] tracking-tight text-[#3A2508] md:text-[2.75rem]">
          Pilihan Mode Pengerjaan
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-balance text-center text-lg leading-relaxed text-[#5A4A33]">
          Buat undangan sendiri, atau serahkan ke kami dan terima beres.
        </p>

        <ul className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
          <Mode
            title="Buat Sendiri"
            flow={<Flow
              you={<>
                <Step n={1} title="Daftar gratis" />
                <Step n={2} title="Pilih template" />
                <Step n={3} title="Isi data & simpan" note="Bisa dari HP maupun laptop" />
                <Step n={4} title="Bayar saat siap terbit" />
              </>}
              admin={<Step title="Siap membantu" note="Bila Anda kesulitan" />}
            />}
            points={[
              'Anda mengisi data dan mengunggah foto sendiri lewat dashboard.',
              'Isi undangan masih bisa diedit setelah disimpan.',
              'Ada panduan langkah demi langkah. Masih kesulitan? Kami pandu sampai bisa.',
            ]}
            action={<Link href="/register" className={buttonClass}><PencilLine className="h-5 w-5" aria-hidden="true" />Buat sendiri</Link>}
          />
          <Mode
            title="Dibuatkan / Terima Beres"
            flow={<Flow
              you={<>
                <Step n={1} title="Pesan lewat WhatsApp" />
                <Step n={2} title="Kirim data & foto" note="Nama, acara, lokasi, dan foto" />
              </>}
              admin={<Step n={3} title="Kirim hasilnya" note="Revisi sampai pas" />}
            />}
            points={[
              'Anda cukup mengirim data dan foto, kami yang memasukkannya.',
              'Ada yang ingin diubah? Tinggal kabari lewat WhatsApp.',
              'Revisi sampai hasilnya sesuai keinginan Anda.',
            ]}
            action={contacts.length > 0 ? <OrderButton contacts={contacts} /> : <p className="text-[#5A4A33]">Pemesanan sedang ditutup sementara.</p>}
          />
        </ul>
      </div>
    </section>
  )
}
