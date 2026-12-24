/**
 * Kebijakan Privasi (publik). Isinya mengikuti data yang benar-benar disimpan aplikasi:
 * perbarui halaman ini bila ada data atau layanan pihak ketiga baru.
 */
import type { Metadata } from 'next'
import { Header } from '@/presentation/components/landing/Header'
import { Footer } from '@/presentation/components/landing/Footer'
import { bodyFont } from '@/presentation/components/landing/fonts'

const CONTACT = { label: '+62 816-1122-201', href: 'https://wa.me/628161122201' }

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | AA Printech',
  description: 'Data apa yang dikumpulkan layanan undangan digital AA Printech, untuk apa dipakai, dan bagaimana Anda bisa menghapusnya.',
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold tracking-tight text-[#3A2508]">{title}</h2>
      <div className="mt-3 space-y-3 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{children}</div>
    </section>
  )
}

const Contact = () => (
  <a href={CONTACT.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
    WhatsApp {CONTACT.label}
  </a>
)

export default function PrivacyPage() {
  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}>
      <Header />
      <main className="mx-auto max-w-2xl px-4 pb-20 pt-28 text-[15px] leading-relaxed text-[#4A3A22] sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] sm:text-4xl">Kebijakan Privasi</h1>
        <p className="mt-3 text-sm text-[#6B5A40]">Berlaku sejak 24 Desember 2026</p>
        <p className="mt-6">
          Halaman ini menjelaskan data apa yang dikumpulkan layanan undangan digital AA Printech di saas.aaprintech.com,
          untuk apa data itu dipakai, dan pilihan yang Anda miliki. Kami tidak menjual data pribadi Anda dan tidak
          memasang iklan.
        </p>

        <Section title="Data yang kami kumpulkan">
          <ul>
            <li><strong>Akun:</strong> nama, email, dan nomor WhatsApp bila diisi. Password disimpan dalam bentuk teracak (hash), sehingga tidak bisa kami baca.</li>
            <li><strong>Toko reseller:</strong> nama usaha, alamat toko, logo, dan pengaturan toko.</li>
            <li><strong>Isi undangan:</strong> nama, tanggal dan lokasi acara, foto, musik, serta data lain yang Anda masukkan, misalnya nomor rekening untuk hadiah.</li>
            <li><strong>Daftar tamu dan RSVP:</strong> nama tamu, nomor WhatsApp bila diisi, status kehadiran, jumlah tamu, dan ucapan.</li>
            <li><strong>Pembayaran:</strong> nomor transaksi, jumlah, status, dan bukti transfer bila Anda mengunggahnya. Nomor kartu dan PIN diproses oleh Midtrans dan tidak kami simpan.</li>
            <li><strong>Data teknis:</strong> alamat IP dipakai sementara untuk membatasi percobaan masuk dan kiriman yang berlebihan. Kami juga menghitung berapa kali sebuah undangan dibuka.</li>
          </ul>
        </Section>

        <Section title="Masuk dengan Google">
          <p>
            Bila Anda memilih masuk dengan Google, kami menerima nama, alamat email, dan keterangan bahwa email itu sudah
            terverifikasi. Kami memakainya hanya untuk membuat akun dan mengenali Anda saat masuk.
          </p>
          <p>
            Kami tidak menerima password Google Anda, tidak menyimpan foto profil Google, dan tidak bisa membuka Gmail,
            kontak, kalender, atau file Google Drive Anda. Data dari Google tidak dipakai untuk iklan dan tidak dijual.
            Anda bisa mencabut akses kapan saja di{' '}
            <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#3A2508] underline underline-offset-4">
              pengaturan akun Google
            </a>
            .
          </p>
        </Section>

        <Section title="Untuk apa data dipakai">
          <ul>
            <li>Membuat, menampilkan, dan mengelola undangan Anda.</li>
            <li>Memproses pembayaran dan memeriksa bukti transfer.</li>
            <li>Mengirim kode verifikasi dan kode lupa password lewat email.</li>
            <li>Menjawab pertanyaan Anda dan menjaga layanan dari penyalahgunaan.</li>
          </ul>
        </Section>

        <Section title="Siapa yang bisa melihat data">
          <ul>
            <li><strong>Undangan yang sudah terbit</strong> bisa dibuka oleh siapa saja yang memiliki tautannya, termasuk foto, lokasi, nomor rekening, serta nama dan ucapan tamu yang ditampilkan di dalamnya.</li>
            <li><strong>Pemilik undangan</strong> melihat daftar tamu dan jawaban RSVP undangannya.</li>
            <li><strong>Reseller</strong> melihat data pelanggan dan undangan yang dikelolanya.</li>
            <li><strong>Admin AA Printech</strong> dapat melihat data di atas untuk menjalankan layanan dan membantu Anda.</li>
          </ul>
        </Section>

        <Section title="Layanan pihak ketiga">
          <ul>
            <li><strong>Midtrans</strong> memproses pembayaran online. Kami mengirim nama, email, nama pesanan, dan jumlah tagihan.</li>
            <li><strong>Google</strong> dipakai untuk masuk dengan akun Google dan menampilkan peta lokasi acara di sebagian undangan.</li>
            <li><strong>Penyedia server dan penyimpanan file</strong> menyimpan database, foto, dan file yang Anda unggah.</li>
            <li>Tautan ke WhatsApp, Instagram, Google Maps, dan Google Calendar membuka layanan tersebut, yang memiliki kebijakan privasinya sendiri.</li>
          </ul>
          <p>Kami juga dapat memberikan data bila diwajibkan oleh hukum yang berlaku di Indonesia.</p>
        </Section>

        <Section title="Cookie">
          <p>
            Kami memakai cookie agar Anda tetap masuk, paling lama 7 hari sejak terakhir digunakan, serta untuk keamanan
            formulir masuk. Browser juga mengingat pilihan tampilan dan musik undangan. Kami tidak memakai cookie iklan
            atau pelacak.
          </p>
        </Section>

        <Section title="Penyimpanan dan keamanan">
          <p>
            Data disimpan selama akun atau undangan Anda masih ada, atau selama diperlukan untuk catatan transaksi.
            Sambungan ke situs dienkripsi (HTTPS) dan akses data dibatasi sesuai peran akun. Tidak ada sistem yang
            sepenuhnya bebas risiko, jadi gunakan password yang kuat dan jangan bagikan kode verifikasi kepada siapa pun.
          </p>
        </Section>

        <Section title="Hak Anda">
          <p>
            Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak meminta salinan,
            perbaikan, atau penghapusan data Anda, serta menarik persetujuan yang pernah diberikan. Undangan bisa Anda
            ubah atau hapus sendiri di dashboard. Untuk menghapus akun atau permintaan lainnya, hubungi kami lewat <Contact />.
          </p>
          <p>Tamu yang ingin nama atau ucapannya dihapus dari undangan dapat menghubungi pemilik undangan atau kami.</p>
        </Section>

        <Section title="Data orang lain dan anak-anak">
          <p>
            Bila Anda memasukkan data tamu, keluarga, atau anak, misalnya pada undangan aqiqah dan khitanan, pastikan Anda
            sudah mendapat izin dari orang tersebut atau orang tuanya.
          </p>
        </Section>

        <Section title="Perubahan dan kontak">
          <p>
            Bila kebijakan ini berubah, versi terbaru dan tanggal berlakunya kami tampilkan di halaman ini. Pertanyaan
            tentang privasi bisa dikirim ke AA Printech lewat <Contact />.
          </p>
        </Section>
      </main>
      <Footer />
    </div>
  )
}
