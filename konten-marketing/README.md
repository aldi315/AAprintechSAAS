# Konten Marketing — aaprintech.com

Video promosi dibuat dengan [Remotion](https://www.remotion.dev/) (React → MP4).
Proyek ini terpisah dari aplikasi Next.js utama: punya `package.json` sendiri dan
dikecualikan dari `tsconfig.json` / ESLint di root.

## Video yang tersedia

| Composition      | Ukuran              | Durasi | Isi                                                           |
| ---------------- | ------------------- | ------ | ------------------------------------------------------------- |
| `NikahflixPromo` | 1080×1920 (9:16)    | 30 dtk | Promo tema Nikahflix untuk Reels / TikTok / Shorts / Story    |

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
