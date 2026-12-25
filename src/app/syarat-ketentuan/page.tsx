/**
 * Syarat dan Ketentuan (publik). Aturan harga, ganti template, dan penerbitan di sini
 * mengikuti cara kerja aplikasi: perbarui bersama-sama bila aturannya berubah.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalContact, LegalPage, LegalSection, legalLinkClass } from '@/presentation/components/landing/LegalPage'
import { siteHost } from '@/lib/site-url'

export const metadata: Metadata = {
  title: 'Syarat dan Ketentuan | AA Printech',
  description: 'Aturan pembayaran, masa aktif, perubahan undangan, dan pengembalian dana layanan undangan digital AA Printech.',
}

export default function TermsPage() {
  return (
    <LegalPage title="Syarat dan Ketentuan" effective="24 Desember 2026">
      <p className="mt-6">
        Syarat ini berlaku untuk layanan undangan digital AA Printech di {siteHost()}. Dengan membuat akun atau
        membayar undangan, Anda menyetujui syarat di halaman ini.
      </p>

      <LegalSection title="Akun">
        <ul>
          <li>Isi data akun dengan benar, dan jaga kerahasiaan password serta kode verifikasi Anda.</li>
          <li>Anda bertanggung jawab atas kegiatan yang dilakukan lewat akun Anda. Segera hubungi kami bila akun dipakai orang lain.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Harga dan pembayaran">
        <ul>
          <li>Undangan bisa dibuat, diedit, dan dilihat hasilnya secara gratis sebelum dibayar.</li>
          <li>Harga mengikuti template yang dipilih dan dibayar sekali per undangan, tanpa langganan.</li>
          <li>Undangan berbayar bisa diterbitkan setelah pembayaran terkonfirmasi. Transfer bank diperiksa lebih dulu oleh admin.</li>
          <li>Perubahan harga template tidak berlaku untuk undangan yang sudah lunas.</li>
          <li>Undangan yang sudah dibayar tidak bisa dihapus sendiri, dan yang sudah dipublikasikan tidak bisa ditarik kembali sendiri. Hubungi kami bila perlu.</li>
          <li>Satu pembayaran berlaku untuk satu undangan. Setelah dibayar atau dipublikasikan, namanya tidak bisa diganti untuk orang atau acara lain, dan alamat undangan yang sudah dipublikasikan tidak bisa diubah. Hubungi kami bila ada salah ketik. Aturan ini berlaku untuk pelanggan dan reseller.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Masa aktif">
        <p>
          Undangan berbayar aktif <strong>minimal 6 bulan sejak pertama kali dipublikasikan, atau sampai 1 bulan setelah
          tanggal acara</strong>, mana yang lebih lama. Anda menentukan sendiri kapan undangan dipublikasikan. Setelah masa aktif berakhir, undangan tertutup otomatis untuk tamu. Hubungi kami bila ingin memperpanjangnya. Tanggal acara paling jauh 2 tahun sejak undangan dipublikasikan. Simpan foto, daftar tamu, dan ucapan yang Anda perlukan sebelum masa aktif berakhir.
        </p>
      </LegalSection>

      <LegalSection title="Perubahan undangan">
        <ul>
          <li>Isi undangan bisa diedit kapan saja selama masih aktif, termasuk setelah terbit.</li>
          <li>Satu pembayaran berlaku untuk <strong>satu acara</strong>. Undangan yang sudah dibayar tidak boleh diubah menjadi undangan untuk acara atau orang lain.</li>
          <li>Perubahan tanggal, tempat, atau penulisan nama untuk acara yang sama tetap diperbolehkan.</li>
          <li>Setelah lunas, template bisa diganti dengan yang harganya sama atau lebih murah, tanpa pengembalian selisih. Untuk template yang lebih mahal, hubungi kami untuk membayar selisihnya.</li>
          <li>Fitur tambahan (QR Check-in dan Filter Selfie) dibayar terpisah dari harga template, berlaku untuk satu undangan, dan bisa ditambah setelah undangan terbit.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Pengembalian dana">
        <p>
          Pembayaran yang sudah terkonfirmasi <strong>tidak dapat dikembalikan</strong>, termasuk bila acara batal, berubah
          pikiran, atau undangan tidak jadi dipakai. Periksa hasil undangan Anda sebelum membayar.
        </p>
        <p>Pengecualian hanya berlaku bila:</p>
        <ul>
          <li>Anda membayar dobel atau lebih dari tagihan untuk undangan yang sama. Kelebihannya kami kembalikan.</li>
          <li>Undangan tidak bisa diterbitkan karena gangguan dari pihak kami, dan tidak dapat kami perbaiki.</li>
        </ul>
        <p>Ajukan lewat <LegalContact /> dengan menyertakan bukti pembayaran.</p>
      </LegalSection>

      <LegalSection title="Isi undangan">
        <ul>
          <li>Anda bertanggung jawab atas foto, musik, teks, nomor rekening, dan data tamu yang Anda masukkan, serta memastikan Anda berhak memakainya.</li>
          <li>Dilarang memakai layanan untuk penipuan, konten yang melanggar hukum, atau mengatasnamakan orang lain.</li>
          <li>Undangan atau akun yang melanggar aturan ini dapat kami nonaktifkan tanpa pengembalian dana.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Reseller">
        <p>
          Reseller menentukan harga jual dan melayani pelanggannya sendiri. Bila Anda memesan lewat reseller, pembayaran
          tetap dilakukan ke AA Printech lewat halaman pembayaran di situs ini, dan ketentuan pembayaran serta
          pengembalian dana di halaman ini berlaku. Komisi reseller dicairkan oleh AA Printech ke rekening reseller.
        </p>
      </LegalSection>

      <LegalSection title="Gangguan layanan">
        <p>
          Kami berusaha menjaga layanan tetap berjalan, tetapi sesekali bisa terhenti karena pemeliharaan atau gangguan di
          luar kendali kami. Periksa kembali tanggal, tempat, dan nomor rekening sebelum membagikan undangan. Ketentuan
          ini tidak mengurangi hak Anda sebagai konsumen menurut hukum Indonesia.
        </p>
      </LegalSection>

      <LegalSection title="Perubahan dan kontak">
        <p>
          Bila syarat ini berubah, versi terbaru dan tanggal berlakunya kami tampilkan di halaman ini. Undangan yang sudah
          dibayar tetap mengikuti masa aktif yang berlaku saat pembayaran. Pengelolaan data Anda dijelaskan di{' '}
          <Link href="/kebijakan-privasi" className={legalLinkClass}>Kebijakan privasi</Link>.
        </p>
        <p>Ada pertanyaan? Hubungi AA Printech lewat <LegalContact />.</p>
      </LegalSection>
    </LegalPage>
  )
}
