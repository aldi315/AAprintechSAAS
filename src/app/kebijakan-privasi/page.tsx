/**
 * Kebijakan Privasi (publik). Isinya mengikuti data yang benar-benar disimpan aplikasi:
 * perbarui halaman ini bila ada data atau layanan pihak ketiga baru.
 */
import type { Metadata } from 'next'
import { LegalContact, LegalPage, LegalSection } from '@/presentation/components/landing/LegalPage'
import { siteHost } from '@/lib/site-url'

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | AA Printech',
  description: 'Data apa yang dikumpulkan layanan undangan digital AA Printech, untuk apa dipakai, dan bagaimana Anda bisa menghapusnya.',
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Kebijakan Privasi" effective="24 Desember 2026">
      <p className="mt-6">
        Halaman ini menjelaskan data apa yang dikumpulkan layanan undangan digital AA Printech di {siteHost()},
        untuk apa data itu dipakai, dan pilihan yang Anda miliki. Kami tidak menjual data pribadi Anda dan tidak
        memasang iklan.
      </p>

      <LegalSection title="Data yang kami kumpulkan">
        <ul>
          <li><strong>Akun:</strong> nama, email, dan nomor WhatsApp bila diisi. Password disimpan dalam bentuk teracak (hash), sehingga tidak bisa kami baca.</li>
          <li><strong>Toko reseller:</strong> nama usaha, alamat toko, logo, dan pengaturan toko.</li>
          <li><strong>Isi undangan:</strong> nama, tanggal dan lokasi acara, foto, musik, serta data lain yang Anda masukkan, misalnya nomor rekening untuk hadiah.</li>
          <li><strong>Form pemesanan:</strong> nama dan nomor WhatsApp pemesan, serta data acara yang Anda isi: nama mempelai dan orang tua, akun Instagram, waktu dan lokasi, rekening, dan alamat kado. Hanya admin yang bisa melihatnya, sampai data itu dipakai di undangan yang terbit. Isian form di toko reseller kami simpan untuk reseller itu, dan juga menjadi pesan WhatsApp dari Anda ke reseller tersebut.</li>
          <li><strong>Daftar tamu dan RSVP:</strong> nama tamu, status kehadiran, jumlah tamu, dan ucapan.</li>
          <li><strong>Pembayaran:</strong> nomor transaksi, jumlah, status, dan bukti bayar bila Anda mengunggahnya. Nomor kartu dan PIN diproses oleh Midtrans dan tidak kami simpan.</li>
          <li><strong>Catatan aktivitas:</strong> apa yang dilakukan di sebuah akun dan kapan, misalnya masuk, mengubah undangan, dan membayar. Hanya admin yang bisa melihatnya.</li>
          <li><strong>Data teknis:</strong> alamat IP dipakai sementara untuk membatasi percobaan masuk dan kiriman yang berlebihan. Kami juga menghitung berapa kali sebuah undangan dibuka.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Masuk dengan Google">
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
      </LegalSection>

      <LegalSection title="Untuk apa data dipakai">
        <ul>
          <li>Membuat, menampilkan, dan mengelola undangan Anda.</li>
          <li>Memproses pembayaran dan memeriksa bukti bayar.</li>
          <li>Mengirim kode verifikasi dan kode lupa password lewat email.</li>
          <li>Menjawab pertanyaan Anda dan menjaga layanan dari penyalahgunaan.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Siapa yang bisa melihat data">
        <ul>
          <li><strong>Undangan yang sudah terbit</strong> bisa dibuka oleh siapa saja yang memiliki tautannya, termasuk foto, lokasi, nomor rekening, serta nama dan ucapan tamu yang ditampilkan di dalamnya.</li>
          <li><strong>Pemilik undangan</strong> melihat daftar tamu dan jawaban RSVP undangannya.</li>
          <li><strong>Reseller</strong> melihat data pelanggan, undangan yang dikelolanya, dan pesanan yang masuk lewat form di tokonya.</li>
          <li><strong>Admin AA Printech</strong> dapat melihat data di atas untuk menjalankan layanan dan membantu Anda.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Layanan pihak ketiga">
        <ul>
          <li><strong>Midtrans</strong> memproses pembayaran online. Kami mengirim nama, email, nama pesanan, dan jumlah tagihan.</li>
          <li><strong>Google</strong> dipakai untuk masuk dengan akun Google dan menampilkan peta lokasi acara di sebagian undangan.</li>
          <li><strong>Telegram</strong> dipakai untuk mengabari admin kami tentang pendaftaran, pesanan, dan pembayaran. Isinya bisa memuat nama, email, dan nomor WhatsApp yang Anda isi saat mendaftar, nama pemesan dan nama di undangan, nama pengirim pembayaran, dan jumlahnya. Nama dan email dari akun Google tidak ikut dikirim.</li>
          <li><strong>Penyedia server dan penyimpanan file</strong> menyimpan database, foto, dan file yang Anda unggah.</li>
          <li>Tautan ke WhatsApp, Facebook, Instagram, Google Maps, dan Google Calendar membuka layanan tersebut, yang memiliki kebijakan privasinya sendiri.</li>
        </ul>
        <p>Kami juga dapat memberikan data bila diwajibkan oleh hukum yang berlaku di Indonesia.</p>
      </LegalSection>

      <LegalSection title="Cookie">
        <p>
          Kami memakai cookie agar Anda tetap masuk, paling lama 7 hari sejak terakhir digunakan, serta untuk keamanan
          formulir masuk. Browser juga mengingat pilihan tampilan dan musik undangan. Kami tidak memakai cookie iklan
          atau pelacak.
        </p>
      </LegalSection>

      <LegalSection title="Penyimpanan dan keamanan">
        <p>
          Data disimpan selama akun atau undangan Anda masih ada, atau selama diperlukan untuk catatan transaksi.
          Sambungan ke situs dienkripsi (HTTPS) dan akses data dibatasi sesuai peran akun. Tidak ada sistem yang
          sepenuhnya bebas risiko, jadi gunakan password yang kuat dan jangan bagikan kode verifikasi kepada siapa pun.
        </p>
      </LegalSection>

      <LegalSection title="Hak Anda">
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak meminta salinan,
          perbaikan, atau penghapusan data Anda, serta menarik persetujuan yang pernah diberikan. Undangan bisa Anda
          ubah atau hapus sendiri di dashboard. Untuk menghapus akun atau permintaan lainnya, hubungi kami lewat <LegalContact />.
        </p>
        <p>Tamu yang ingin nama atau ucapannya dihapus dari undangan dapat menghubungi pemilik undangan atau kami.</p>
      </LegalSection>

      <LegalSection title="Data orang lain dan anak-anak">
        <p>
          Bila Anda memasukkan data tamu, keluarga, atau anak, misalnya pada undangan aqiqah dan khitanan, pastikan Anda
          sudah mendapat izin dari orang tersebut atau orang tuanya.
        </p>
      </LegalSection>

      <LegalSection title="Perubahan dan kontak">
        <p>
          Bila kebijakan ini berubah, versi terbaru dan tanggal berlakunya kami tampilkan di halaman ini. Pertanyaan
          tentang privasi bisa dikirim ke AA Printech lewat <LegalContact />.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
