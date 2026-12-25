# Konten Marketing — aaprintech.com

Video promosi dibuat dengan [Remotion](https://www.remotion.dev/) (React → MP4).
Proyek ini terpisah dari aplikasi Next.js utama: punya `package.json` sendiri dan
dikecualikan dari `tsconfig.json` / ESLint di root.

## Video yang tersedia

| Composition      | Ukuran              | Durasi | Isi                                                           |
| ---------------- | ------------------- | ------ | ------------------------------------------------------------- |
| `UndanganStatus` | 1080×1920 (9:16)    | 29 dtk | Status WhatsApp: promo undangan digital undangan.aaprintech.com |
| `TutorialUndangan` | 1920×1080 (16:9) | 71 dtk | Cara membuat undangan: daftar sampai terbit |
| `NikahflixPromo` | 1080×1920 (9:16)    | 30 dtk | Promo tema Nikahflix untuk Reels / TikTok / Shorts / Story    |

### UndanganStatus

Alur: "Mau nikah?" → tautan bernama tamu → 151 template → isi undangan → RSVP & fitur tambahan →
harga dan alamat situs.

- Render: `npm run render:status` → `out/undangan-status.mp4`
- Teks, harga, jumlah template, alamat situs: `src/undangan/data.ts` dan `src/undangan/scenes.tsx`
- Gambar template (`public/undangan/`) adalah screenshot halaman contoh di situs, diambil dengan
  `node scripts/ambil-screenshot.mjs <folder> <slug...>`
- Musik orisinal, dibuat ulang dengan `python scripts/buat-musik.py`

### TutorialUndangan

Alur: daftar → data → template → fitur → desain → bayar → terbit → tampilan tamu.

- Render: `npm run render:tutorial` → `out/tutorial-undangan.mp4`
- Urutan layar, teks, titik klik, dan fokus kamera: `src/tutorial/data.ts`
- Gambar di `public/tutorial/` adalah screenshot aplikasi dengan database contoh (bukan data produksi);
  kode QRIS disamarkan. Bila tampilan aplikasi berubah, screenshot perlu diambil ulang.
- Voice over: teksnya di `scripts/buat-narasi.py`; `pip install edge-tts`, lalu `python scripts/buat-narasi.py`
  (suara bawaan Andrew; `... gadis` atau `... ardi` untuk suara lain). Teks dikirim ke layanan online Microsoft Edge lewat jalur tidak
  resmi, jadi hak pakai komersialnya tidak dijamin. Durasi video mengikuti panjang narasi.
- Musik: `python scripts/buat-musik.py 71.1 public/tutorial/musik.mp3` (sesuaikan detiknya dengan durasi video)

### NikahflixPromo

Alur scene: Intro logo → "Siapa yang Menikah?" → Hero + countdown → Episode kisah
cinta → Galeri poster → Fitur & subdomain → CTA `aaprintech.com`.

Warna, font (Bebas Neue + Lato) dan foto contoh disamakan dengan template
`src/presentation/invitation/templates/nikahflix` agar konsisten.

## Perintah

```bash
npm install          # sekali saja
npm run dev          # buka Remotion Studio untuk preview & edit
npm run render       # render ke out/nikahflix-promo.mp4
npm run still        # thumbnail PNG ke out/nikahflix-thumbnail.png
npm run typecheck
```

Render butuh koneksi internet (font Google & foto Unsplash dimuat saat render).
Folder `out/` diabaikan git.

## Mengubah konten

- Nama pasangan, tanggal, domain: `src/theme.ts`
- Teks tiap scene: `src/scenes/*.tsx`
- Urutan & durasi scene: `src/NikahflixPromo.tsx`
- Musik latar: taruh file di `public/` lalu tambahkan `<Audio src={staticFile('lagu.mp3')} />` di `NikahflixPromo.tsx`
  (pastikan lisensinya aman untuk iklan).
