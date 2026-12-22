/**
 * Tema Standar — preset untuk Standar 01–43 (Demo 01–43 di katalog aaprintech.com).
 *
 * Seperti Luxury, Minimalist & Floral, tema Standar memakai komponen section
 * Premium (`*_premium`) dengan gaya cover 'art'. Warna, font, dan gambar latar
 * mengikuti demo masing-masing; gambar diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/${path}`

const base = {
  radius: 8,
  buttonRadius: 6,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'arch' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const STANDAR_PRESETS: Record<string, PremiumPreset> = {
  'standar-01': def({
    id: 'standar-01', name: 'Standar 01 — Wayang Emas',
    fonts: { eyebrow: 'elsie', title: 'elsieSwash', names: 'elsieSwash', body: 'elsie' },
    colors: { bg: '#212020', alt: '#1A1919', surface: '#2B2929', primary: '#EEC373', onPrimary: '#232323', heading: '#EEC373', text: '#F4DFBA', dark: '#141313', darkText: '#F4DFBA', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: '', section: U('2025/01/pngtree-padang-minang-pattern-png-image_7598977-e1737601977621.png'), closing: '',
      tint: '#212020E6', coverText: '#F4DFBA', card: '#00000000', cardText: '#F4DFBA', namesColor: '#EEC373', guestColor: '#EEC373',
      coverEmblem: { src: U('2025/01/WDP58-01-1.png'), width: '230px' },
    },
  }),
  'standar-02': def({
    id: 'standar-02', name: 'Standar 02 — Jingga Senja',
    fonts: { eyebrow: 'barlow', title: 'prata', names: 'prata', body: 'barlow' },
    colors: { bg: '#FCA957', alt: '#DE975C', surface: '#FFFFFF', primary: '#8F4E19', onPrimary: '#FFD4B0', heading: '#FFFFFF', text: '#5D2A00', dark: '#8F4E19', darkText: '#FFD4B0', overlay: '#6A360B' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/01.jpg'), section: '', closing: U('2025/01/01.jpg'),
      tint: '#FCA957B3', coverTint: '#FCA957B3', coverText: '#FFFFFF', card: '#FFFFFF33', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'standar-03': def({
    id: 'standar-03', name: 'Standar 03 — Merah Muda Wayang',
    fonts: { eyebrow: 'elsie', title: 'elsieSwash', names: 'elsieSwash', body: 'lora' },
    colors: { bg: '#FFE8E8', alt: '#FFF5F5', surface: '#FFFFFF', primary: '#CFA52D', onPrimary: '#FFFFFF', heading: '#363636', text: '#333333', dark: '#363636', darkText: '#FFFFFF', overlay: '#363636' },
    art: {
      cover: U('2025/01/BG-WDP-60.jpg'), section: U('2025/01/BG-WDP-60.jpg'), closing: U('2025/01/BG-WDP-60.jpg'),
      tint: '#FFE8E8B3', coverTint: '#FFE8E8B3', coverText: '#363636', card: '#FFFFFFB3', cardText: '#333333', namesColor: '#363636', guestColor: '#333333',
      coverEmblem: { src: U('2025/01/WDP58-01-1.png'), width: '170px' },
      coverDecor: [{ src: U('2026/05/WDP58-02-blue-1024x601.png'), at: 'bottom', width: '100%' }],
    },
  }),
  'standar-04': def({
    id: 'standar-04', name: 'Standar 04 — Malam Rustic',
    fonts: { eyebrow: 'dmSerif', title: 'abril', names: 'abril', body: 'lora' },
    colors: { bg: '#292927', alt: '#323230', surface: '#363634', primary: '#E4AA72', onPrimary: '#292927', heading: '#FFFFFF', text: '#E6E6E6', dark: '#1E1E1C', darkText: '#FFFFFF', overlay: '#000000' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/wdp_cover_03.png'), section: '', closing: U('2025/01/wdp_cover_03.png'),
      tint: '#00000000', coverTint: '#0000004D', coverText: '#FFFFFF', card: '#0000004D', cardText: '#FFFFFF', namesColor: '#E4AA72', guestColor: '#E4AA72',
    },
  }),
  'standar-05': def({
    id: 'standar-05', name: 'Standar 05 — Krem Teal',
    fonts: { eyebrow: 'times', title: 'lora', names: 'oleo', body: 'lora' },
    colors: { bg: '#FFF1CF', alt: '#FFF7E3', surface: '#FFFFFF', primary: '#015668', onPrimary: '#FFFFFF', heading: '#263F44', text: '#263F44', dark: '#263F44', darkText: '#FFD369', overlay: '#263F44' },
    art: {
      cover: U('2025/01/pexels-photo-256737.png'), section: '', closing: U('2025/01/1.jpg'),
      tint: '#00000000', coverText: '#263F44', card: '#FFFFFFB3', cardText: '#263F44', namesColor: '#263F44', guestColor: '#015668',
    },
  }),
  'standar-06': def({
    id: 'standar-06', name: 'Standar 06 — Sakura',
    fonts: { eyebrow: 'italiana', title: 'fleur', names: 'fleur', body: 'poppins' },
    colors: { bg: '#FFE7EC', alt: '#FFF7F4', surface: '#FFFFFF', primary: '#8A0947', onPrimary: '#FFFFFF', heading: '#8A0947', text: '#292929', dark: '#8A0947', darkText: '#FFFFFF', overlay: '#ED8CA4' },
    radius: 0, buttonRadius: 0,
    art: {
      cover: U('2025/01/Cherry_blossom.png'), section: '', alt: U('2025/01/BG-PATTERN.jpg'), closing: U('2025/01/Cherry_blossom.png'),
      tint: '#FFE7ECCC', coverText: '#292929', card: '#FFFFFF5E', cardText: '#292929', namesColor: '#8A0947', guestColor: '#292929',
    },
  }),
  'standar-07': def({
    id: 'standar-07', name: 'Standar 07 — Kertas Biru Emas',
    fonts: { eyebrow: 'lora', title: 'elsieSwash', names: 'elsieSwash', body: 'lora' },
    colors: { bg: '#FBF7EF', alt: '#FBF7EF', surface: '#FFFFFF', primary: '#BF811F', onPrimary: '#FFFFFF', heading: '#BF811F', text: '#0F384A', dark: '#0F384A', darkText: '#FFFFFF', overlay: '#0F384A' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/BG-56.jpg'), section: U('2025/01/BG-56.jpg'), closing: U('2025/01/BG-56.jpg'),
      tint: '#FFFFFF00', coverText: '#0F384A', card: '#FFFFFF80', cardText: '#0F384A', namesColor: '#BF811F', guestColor: '#0F384A',
      coverEmblem: { src: U('2025/01/basmalah.png'), width: '170px' },
    },
  }),
  'standar-08': def({
    id: 'standar-08', name: 'Standar 08 — Hitam Emas',
    fonts: { eyebrow: 'playfair', title: 'greatVibes', names: 'greatVibes', body: 'nunitoSans' },
    colors: { bg: '#000000', alt: '#0E0E0E', surface: '#161616', primary: '#ECBB6C', onPrimary: '#000000', heading: '#ECBB6C', text: '#AFAFAF', dark: '#000000', darkText: '#FFFFFF', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/BG-01.png'), section: U('2025/01/BG-patern.png'), closing: U('2025/01/BG-01.png'),
      tint: '#000000CC', coverTint: '#00000033', coverText: '#FFFFFF', card: '#0000004D', cardText: '#FFFFFF', namesColor: '#ECBB6C', guestColor: '#FFFFFF',
    },
  }),
  'standar-09': def({
    id: 'standar-09', name: 'Standar 09 — Arang Merah Muda',
    fonts: { eyebrow: 'barlow', title: 'oldStandard', names: 'niconne', body: 'nunito' },
    colors: { bg: '#FFFFFF', alt: '#FFF1F4', surface: '#FFFFFF', primary: '#EB6687', onPrimary: '#FFFFFF', heading: '#EB6687', text: '#202219', dark: '#343532', darkText: '#FFFFFF', overlay: '#343532' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#343532', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#EB6687',
    },
  }),
  'standar-10': def({
    id: 'standar-10', name: 'Standar 10 — Emas Krem',
    fonts: { eyebrow: 'barlow', title: 'niconne', names: 'niconne', body: 'questrial' },
    colors: { bg: '#FFFFFF', alt: '#FAF6F0', surface: '#FFFFFF', primary: '#B8996C', onPrimary: '#FFFFFF', heading: '#B8996C', text: '#3D3D3D', dark: '#3D3D3D', darkText: '#FFFFFF', overlay: '#B8996C' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/WDP_53_01.png'), section: U('2025/01/WDP_PATTERN.jpg'), closing: U('2025/01/WDP_53_01.png'),
      tint: '#FFFFFF33', coverTint: '#00000059', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'standar-11': def({
    id: 'standar-11', name: 'Standar 11 — Biru Langit',
    fonts: { eyebrow: 'nunitoSans', title: 'prata', names: 'greatVibes', body: 'nunitoSans' },
    colors: { bg: '#FFFFFF', alt: '#E8F4FF', surface: '#FFFFFF', primary: '#5995ED', onPrimary: '#FFFFFF', heading: '#3D4A67', text: '#3D4A67', dark: '#3D4A67', darkText: '#FFFFFF', overlay: '#3D4A67' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/WDP_52.jpg'), section: '', closing: U('2025/01/WDP_52.jpg'),
      tint: '#00000000', coverTint: '#00000059', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'standar-12': def({
    id: 'standar-12', name: 'Standar 12 — Lavender Pastel',
    fonts: { eyebrow: 'lora', title: 'oleo', names: 'abril', body: 'questrial' },
    colors: { bg: '#FFF1E6', alt: '#FFF7F0', surface: '#FFFFFF', primary: '#6F3DB7', onPrimary: '#FFFFFF', heading: '#6F3DB7', text: '#7E6C99', dark: '#6F3DB7', darkText: '#FFFFFF', overlay: '#9C89B8' },
    art: {
      cover: U('2025/01/BG_01.png'), section: U('2025/01/BG_02.png'), closing: U('2025/01/BG_01.png'),
      tint: '#FFF1E699', coverText: '#9C89B8', card: '#FFFFFFB3', cardText: '#6F3DB7', namesColor: '#F4BF5D', guestColor: '#6F3DB7',
      coverEmblem: { src: U('2025/01/03-17-1.png'), width: '200px' },
    },
  }),
  'standar-13': def({
    id: 'standar-13', name: 'Standar 13 — Emas Klasik',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'oleo', body: 'lora' },
    colors: { bg: '#FBF8F3', alt: '#F4EEE4', surface: '#FFFFFF', primary: '#B89768', onPrimary: '#FFFFFF', heading: '#B89768', text: '#323233', dark: '#323233', darkText: '#FFFFFF', overlay: '#323233' },
    art: {
      cover: U('2025/01/bg.jpg'), section: U('2025/01/bg-1-1.jpg'), closing: U('2025/01/1.jpg'),
      tint: '#FFFFFF80', coverTint: '#323233A6', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#D9B886', guestColor: '#FFFFFF',
    },
  }),
  'standar-14': def({
    id: 'standar-14', name: 'Standar 14 — Malam Tembaga',
    fonts: { eyebrow: 'times', title: 'prata', names: 'prata', body: 'times' },
    colors: { bg: '#2C3138', alt: '#353B43', surface: '#3A4049', primary: '#D59E62', onPrimary: '#2C3138', heading: '#D59E62', text: '#FFFFFF', dark: '#22262C', darkText: '#FFFFFF', overlay: '#000000' },
    art: {
      cover: U('2025/03/360_F_293654979_sHB0vY0N1PsrJYBocvURAyNM5ch7ITh1.jpg'), section: U('2025/03/360_F_293654979_sHB0vY0N1PsrJYBocvURAyNM5ch7ITh1.jpg'), closing: U('2025/03/360_F_293654979_sHB0vY0N1PsrJYBocvURAyNM5ch7ITh1.jpg'),
      tint: '#2C3138D9', coverTint: '#2C3138B3', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#D59E62',
      coverDecor: [{ src: U('2025/01/03-11.png'), at: 'top', width: '90%' }, { src: U('2025/01/03-11.png'), at: 'bottom', width: '90%' }],
    },
  }),
  'standar-15': def({
    id: 'standar-15', name: 'Standar 15 — Merah Muda Navy',
    fonts: { eyebrow: 'lora', title: 'playfair', names: 'oleo', body: 'lora' },
    colors: { bg: '#FFE3ED', alt: '#FFF2F7', surface: '#FFFFFF', primary: '#9656A1', onPrimary: '#FFFFFF', heading: '#3F4D71', text: '#7A7A7A', dark: '#3F4D71', darkText: '#FFFFFF', overlay: '#3F4D71' },
    art: {
      cover: U('2025/01/pexels-photo-931796-scaled-1.jpeg'), section: U('2025/01/BG.png'), closing: U('2025/01/pexels-photo-931796-scaled-1.jpeg'),
      tint: '#FFE3ED99', coverTint: '#3F4D7166', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/Asset-1-1.png'), width: '120px' },
    },
  }),
  'standar-16': def({
    id: 'standar-16', name: 'Standar 16 — Periwinkle',
    fonts: { eyebrow: 'playfair', title: 'playfair', names: 'greatVibes', body: 'playfair' },
    colors: { bg: '#FFFFFF', alt: '#F1F1FB', surface: '#FFFFFF', primary: '#494CA2', onPrimary: '#FFFFFF', heading: '#746AC4', text: '#494CA2', dark: '#8186D5', darkText: '#FFFFFF', overlay: '#494CA2' },
    art: {
      cover: U('2025/01/pexels-photo-247858.png'), section: '', closing: U('2025/01/pexels-photo-247858.png'),
      tint: '#00000000', coverTint: '#494CA299', coverText: '#FFFFFF', card: '#FFFFFF26', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/01-4.png'), width: '140px' },
    },
  }),
  'standar-17': def({
    id: 'standar-17', name: 'Standar 17 — Marun Senja',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'greatVibes', body: 'lora' },
    colors: { bg: '#FFFFFF', alt: '#FFF6E0', surface: '#FFFFFF', primary: '#940A37', onPrimary: '#FFFFFF', heading: '#7B1300', text: '#54595F', dark: '#7B1300', darkText: '#FFFFFF', overlay: '#7B1300' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/silhouette-of-man-and-woman-kissing-1024975-scaled-1.jpg'), section: '', closing: U('2025/01/silhouette-of-man-and-woman-kissing-1024975-scaled-1.jpg'),
      tint: '#00000000', coverTint: '#7B130066', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFD369',
      coverEmblem: { src: U('2025/01/01-4.png'), width: '170px' },
    },
  }),
  'standar-18': def({
    id: 'standar-18', name: 'Standar 18 — Pink Cerah',
    fonts: { eyebrow: 'times', title: 'prata', names: 'prata', body: 'robotoCondensed' },
    colors: { bg: '#FFFFFF', alt: '#FFF0F5', surface: '#FFFFFF', primary: '#FF4486', onPrimary: '#FFFFFF', heading: '#4054B2', text: '#54595F', dark: '#FF4486', darkText: '#FFFFFF', overlay: '#4054B2' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/pexels-photo-1767434.jpeg'), section: '', closing: U('2025/01/pexels-photo-1767434.jpeg'),
      tint: '#00000000', coverTint: '#0000004D', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/03-17-1.png'), width: '80px' },
    },
  }),
  'standar-19': def({
    id: 'standar-19', name: 'Standar 19 — Marun Emas',
    fonts: { eyebrow: 'robotoCondensed', title: 'abril', names: 'abril', body: 'robotoCondensed' },
    colors: { bg: '#701E23', alt: '#5E181C', surface: '#7E2A2F', primary: '#FFCC43', onPrimary: '#701E23', heading: '#FFCC43', text: '#FFFFFF', dark: '#000000', darkText: '#FFFFFF', overlay: '#000000' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/pexels-photo-1004014.jpeg'), section: '', closing: U('2025/01/pexels-photo-1004014.jpeg'),
      tint: '#00000000', coverTint: '#00000080', coverText: '#FFFFFF', card: '#00000040', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFCC43',
      coverEmblem: { src: U('2025/01/01-9.png'), width: '190px' },
    },
  }),
  'standar-20': def({
    id: 'standar-20', name: 'Standar 20 — Ungu Malam',
    fonts: { eyebrow: 'barlow', title: 'abril', names: 'abril', body: 'robotoCondensed' },
    colors: { bg: '#C9D4E8', alt: '#DCE4F2', surface: '#FFFFFF', primary: '#2E003A', onPrimary: '#FFC8DD', heading: '#2E003A', text: '#2E003A', dark: '#2E003A', darkText: '#FFFFFF', overlay: '#2E003A' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/pexels-photo-2930087.jpeg'), section: U('2025/01/BG.png'), closing: U('2025/01/pexels-photo-2930087.jpeg'),
      tint: '#C9D4E899', coverTint: '#2E003A80', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFC8DD',
    },
  }),
  'standar-21': def({
    id: 'standar-21', name: 'Standar 21 — Teal Kertas',
    fonts: { eyebrow: 'barlow', title: 'niconne', names: 'niconne', body: 'lora' },
    colors: { bg: '#F7F3EC', alt: '#EFE9DF', surface: '#FFFFFF', primary: '#2E3839', onPrimary: '#FFFFFF', heading: '#2E3839', text: '#54595F', dark: '#2E3839', darkText: '#FFFFFF', overlay: '#2E3839', button: '#FFFFFF', onButton: '#2E3839' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: U('2025/01/pexels-photo-1187079.jpeg'), section: U('2025/01/paper-1.png'), closing: U('2025/01/pexels-photo-1187079.jpeg'),
      tint: '#FFFFFF33', coverTint: '#2E383999', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'standar-22': def({
    id: 'standar-22', name: 'Standar 22 — Arang Tembaga',
    fonts: { eyebrow: 'times', title: 'prata', names: 'prata', body: 'times' },
    colors: { bg: '#2C3138', alt: '#353B43', surface: '#3A4049', primary: '#D59E62', onPrimary: '#2C3138', heading: '#D59E62', text: '#FFFFFF', dark: '#22262C', darkText: '#FFFFFF', overlay: '#000000' },
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#2C3138', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#D59E62',
      coverDecor: [{ src: U('2025/01/03-11.png'), at: 'top', width: '90%' }, { src: U('2025/01/03-11.png'), at: 'bottom', width: '90%' }],
    },
  }),
  'standar-23': def({
    id: 'standar-23', name: 'Standar 23 — Hijau Segar',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'greatVibes', body: 'nunito' },
    colors: { bg: '#FFFFFF', alt: '#F9F8F6', surface: '#FFFFFF', primary: '#99CE4C', onPrimary: '#FFFFFF', heading: '#99CE4C', text: '#54595F', dark: '#54595F', darkText: '#FFFFFF', overlay: '#54595F' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/01-28.png'), section: '', closing: U('2025/01/01-28.png'),
      tint: '#00000000', coverText: '#54595F', card: '#FFFFFFB3', cardText: '#54595F', namesColor: '#7FB236', guestColor: '#54595F',
      coverEmblem: { src: U('2025/01/02-29.png'), width: '200px' },
    },
  }),
  'standar-24': def({
    id: 'standar-24', name: 'Standar 24 — Merah Mawar',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'greatVibes', body: 'robotoCondensed' },
    colors: { bg: '#FFF2F2', alt: '#FFE2E4', surface: '#FFFFFF', primary: '#E9545C', onPrimary: '#FFFFFF', heading: '#E9545C', text: '#4A4A4A', dark: '#E9545C', darkText: '#FFFFFF', overlay: '#E9545C' },
    radius: 10, buttonRadius: 10,
    art: {
      cover: U('2025/01/photo-1475720927035-c23a9bc5cac3.jpg'), section: '', closing: U('2025/01/photo-1475720927035-c23a9bc5cac3.jpg'),
      tint: '#00000000', coverTint: '#0000004D', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'standar-25': def({
    id: 'standar-25', name: 'Standar 25 — Peach Senja',
    fonts: { eyebrow: 'lora', title: 'oldStandard', names: 'greatVibes', body: 'lora' },
    colors: { bg: '#FFEEDF', alt: '#FFF6EE', surface: '#FFFFFF', primary: '#C98A52', onPrimary: '#FFFFFF', heading: '#000000', text: '#54595F', dark: '#000000', darkText: '#FFFFFF', overlay: '#000000' },
    art: {
      cover: U('2025/01/photo-1510348801253-3dee3b9296ec.jpg'), section: '', closing: U('2025/01/scott-webb-PAQ1NtZVcl0-unsplash-scaled-1.jpg'),
      tint: '#00000000', coverTint: '#00000059', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/01-12.png'), width: '190px' },
    },
  }),
  'standar-26': def({
    id: 'standar-26', name: 'Standar 26 — Navy Oranye',
    fonts: { eyebrow: 'lora', title: 'playfair', names: 'greatVibes', body: 'lora' },
    colors: { bg: '#304057', alt: '#3A4B64', surface: '#3E5069', primary: '#F69B22', onPrimary: '#FFFFFF', heading: '#F69B22', text: '#FFFFFF', dark: '#24324A', darkText: '#FFFFFF', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/01-13.png'), section: U('2025/01/01-13.png'), closing: U('2025/01/01-13.png'),
      tint: '#304057CC', coverTint: '#304057B3', coverText: '#FFFFFF', card: '#00000040', cardText: '#FFFFFF', namesColor: '#F69B22', guestColor: '#FFFFFF',
    },
  }),
  'standar-27': def({
    id: 'standar-27', name: 'Standar 27 — Garis Biru Bunga',
    fonts: { eyebrow: 'playfair', title: 'greatVibes', names: 'greatVibes', body: 'lora' },
    colors: { bg: '#EEF4FA', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#65B65F', onPrimary: '#FFFFFF', heading: '#C01010', text: '#54595F', dark: '#C01010', darkText: '#FFFFFF', overlay: '#C01010' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/01-1-1.png'), section: U('2025/01/01-1-1.png'), closing: U('2025/01/01-1-1.png'),
      tint: '#FFFFFF66', coverText: '#54595F', card: '#FFFFFFCC', cardText: '#54595F', namesColor: '#C01010', guestColor: '#C01010',
      coverEmblem: { src: U('2025/01/003.png'), width: '170px' },
    },
  }),
  'standar-28': def({
    id: 'standar-28', name: 'Standar 28 — Krem Peach',
    fonts: { eyebrow: 'barlow', title: 'grandstander', names: 'grandstander', body: 'robotoCondensed' },
    colors: { bg: '#F9F4EE', alt: '#FFF9F3', surface: '#FFFFFF', primary: '#343133', onPrimary: '#FFC0B3', heading: '#343133', text: '#343133', dark: '#343133', darkText: '#FFFFFF', overlay: '#343133' },
    radius: 16, buttonRadius: 999,
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#F9F4EE', coverText: '#343133', card: '#FFC0B366', cardText: '#343133', namesColor: '#343133', guestColor: '#343133',
      coverEmblem: { src: U('2025/01/08-2.png'), width: '300px' },
    },
  }),
  'standar-29': def({
    id: 'standar-29', name: 'Standar 29 — Biru Pucat',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'greatVibes', body: 'nunito' },
    colors: { bg: '#CFD9E2', alt: '#E2E9EF', surface: '#FFFFFF', primary: '#124B74', onPrimary: '#FFFFFF', heading: '#124B74', text: '#124B74', dark: '#124B74', darkText: '#FFFFFF', overlay: '#124B74' },
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#CFD9E2', coverText: '#2F77A0', card: '#FFFFFF80', cardText: '#124B74', namesColor: '#124B74', guestColor: '#F69B22',
      coverEmblem: { src: U('2025/01/02-16.png'), width: '190px' },
    },
  }),
  'standar-30': def({
    id: 'standar-30', name: 'Standar 30 — Ungu Toska',
    fonts: { eyebrow: 'lora', title: 'playfair', names: 'abril', body: 'questrial' },
    colors: { bg: '#FFFFFF', alt: '#EFFFFC', surface: '#FFFFFF', primary: '#05CFB4', onPrimary: '#FFFFFF', heading: '#3F4D71', text: '#54595F', dark: '#350657', darkText: '#FFFFFF', overlay: '#350657' },
    art: {
      cover: '', section: U('2025/01/BG.png'), closing: '',
      tint: '#FFFFFF99', coverTint: '#350657', coverText: '#FFFFFF', card: '#FFFFFF1A', cardText: '#FFFFFF', namesColor: '#C8FFE2', guestColor: '#05CFB4',
      coverEmblem: { src: U('2025/01/basmalah.png'), width: '200px' },
    },
  }),
  'standar-31': def({
    id: 'standar-31', name: 'Standar 31 — Krem Cokelat',
    fonts: { eyebrow: 'playfair', title: 'greatVibes', names: 'greatVibes', body: 'nunito' },
    colors: { bg: '#FAF1E8', alt: '#FFF8F1', surface: '#FFFFFF', primary: '#AE8F7A', onPrimary: '#FFFFFF', heading: '#B78665', text: '#5A4A40', dark: '#AE8F7A', darkText: '#FFFFFF', overlay: '#AE8F7A', button: '#FFFFFF', onButton: '#8A6A55' },
    buttonRadius: 999,
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#AE8F7A', coverText: '#FFFFFF', card: '#FFFFFF26', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/01-16.png'), width: '130px' },
    },
  }),
  'standar-32': def({
    id: 'standar-32', name: 'Standar 32 — Marun Gadang',
    fonts: { eyebrow: 'lora', title: 'oleo', names: 'oleo', body: 'lora' },
    colors: { bg: '#FFFFFF', alt: '#FBF5EC', surface: '#FFFFFF', primary: '#770000', onPrimary: '#FFFFFF', heading: '#770000', text: '#54595F', dark: '#770000', darkText: '#F4D874', overlay: '#770000' },
    art: {
      cover: U('2025/01/02-18.png'), section: U('2025/01/1.jpg'), closing: U('2025/01/02-18.png'),
      tint: '#FFFFFFB3', coverTint: '#77000099', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#F4D874',
      coverEmblem: { src: U('2025/01/pngtree-gadang-house-west-sumatra-png-image_6486852.png'), width: '260px' },
    },
  }),
  'standar-33': def({
    id: 'standar-33', name: 'Standar 33 — Teal Salem',
    fonts: { eyebrow: 'lora', title: 'greatVibes', names: 'greatVibes', body: 'nunito' },
    colors: { bg: '#013147', alt: '#0A3D55', surface: '#0F4660', primary: '#E6A39A', onPrimary: '#013147', heading: '#E6A39A', text: '#FFFFFF', dark: '#01263A', darkText: '#FFFFFF', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#013147', coverText: '#FFFFFF', card: '#FFFFFF14', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#E6A39A',
      coverEmblem: { src: U('2025/01/02-19.png'), width: '230px' },
    },
  }),
  'standar-34': def({
    id: 'standar-34', name: 'Standar 34 — Cokelat Emas',
    fonts: { eyebrow: 'lora', title: 'niconne', names: 'niconne', body: 'messiri' },
    colors: { bg: '#F1C69C', alt: '#F7DABD', surface: '#FFFFFF', primary: '#291F1D', onPrimary: '#F1C69C', heading: '#291F1D', text: '#291F1D', dark: '#291F1D', darkText: '#D29D61', overlay: '#291F1D' },
    art: {
      cover: U('2025/01/01-18.png'), section: '', closing: U('2025/01/01-18.png'),
      tint: '#00000000', coverTint: '#291F1D99', coverText: '#D29D61', card: '#00000040', cardText: '#D29D61', namesColor: '#D29D61', guestColor: '#D29D61',
      coverDecor: [{ src: U('2025/01/02-20.png'), at: 'top', width: '60%' }, { src: U('2025/01/03-11.png'), at: 'bottom', width: '60%' }],
    },
  }),
  'standar-35': def({
    id: 'standar-35', name: 'Standar 35 — Rustic Gelap',
    fonts: { eyebrow: 'dmSerif', title: 'abril', names: 'abril', body: 'oleo' },
    colors: { bg: '#292927', alt: '#323230', surface: '#363634', primary: '#E4AA72', onPrimary: '#292927', heading: '#FFFFFF', text: '#E6E6E6', dark: '#1E1E1C', darkText: '#FFFFFF', overlay: '#000000' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: '', section: '', closing: '',
      tint: '#00000000', coverTint: '#292927', coverText: '#FFFFFF', card: '#FFFFFF0F', cardText: '#FFFFFF', namesColor: '#E4AA72', guestColor: '#E4AA72',
      coverEmblem: { src: U('2025/01/03-17.png'), width: '190px' },
    },
  }),
  'standar-36': def({
    id: 'standar-36', name: 'Standar 36 — Koral Manis',
    fonts: { eyebrow: 'elsieSwash', title: 'elsieSwash', names: 'elsieSwash', body: 'poppins' },
    colors: { bg: '#FF8C8C', alt: '#F6A8A8', surface: '#FFFFFF', primary: '#773737', onPrimary: '#FFFFFF', heading: '#773737', text: '#5A2A2A', dark: '#773737', darkText: '#FFFFFF', overlay: '#773737' },
    buttonRadius: 999,
    art: {
      cover: '', section: U('2025/01/01-20.png'), closing: '',
      tint: '#F6A8A8B3', coverTint: '#FF8C8C', coverText: '#FFFFFF', card: '#FFFFFF4D', cardText: '#773737', namesColor: '#773737', guestColor: '#773737',
      coverEmblem: { src: U('2025/01/02-22.png'), width: '200px' },
    },
  }),
  'standar-37': def({
    id: 'standar-37', name: 'Standar 37 — Hijau Mint',
    fonts: { eyebrow: 'nunitoSans', title: 'greatVibes', names: 'greatVibes', body: 'nunitoSans' },
    colors: { bg: '#22B573', alt: '#1FA468', surface: '#FFFFFF', primary: '#FFFFFF', onPrimary: '#22B573', heading: '#C8FFCF', text: '#FFFFFF', dark: '#178A57', darkText: '#FFFFFF', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/01-21.png'), section: '', closing: U('2025/01/01-21.png'),
      tint: '#00000000', coverTint: '#22B57399', coverText: '#FFFFFF', card: '#FFFFFF26', cardText: '#FFFFFF', namesColor: '#C8FFCF', guestColor: '#FFFFFF',
      coverEmblem: { src: U('2025/01/5-1.png'), width: '220px' },
    },
  }),
  'standar-38': def({
    id: 'standar-38', name: 'Standar 38 — Plum Magenta',
    fonts: { eyebrow: 'oleo', title: 'oleo', names: 'oleo', body: 'nunitoSans' },
    colors: { bg: '#610A3E', alt: '#540835', surface: '#701049', primary: '#D01476', onPrimary: '#FFFFFF', heading: '#FF6FB5', text: '#FFFFFF', dark: '#4A062E', darkText: '#FFFFFF', overlay: '#000000' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/BACKGROUND.png'), section: '', closing: U('2025/01/BACKGROUND.png'),
      tint: '#00000000', coverText: '#D01476', card: '#FFFFFFCC', cardText: '#610A3E', namesColor: '#D01476', guestColor: '#D01476',
    },
  }),
  'standar-39': def({
    id: 'standar-39', name: 'Standar 39 — Ungu Kuning',
    fonts: { eyebrow: 'raleway', title: 'oleo', names: 'oleo', body: 'raleway' },
    colors: { bg: '#50034D', alt: '#310034', surface: '#FFFFFF', primary: '#FFEC9C', onPrimary: '#50034D', heading: '#FFEC9C', text: '#FFFFFF', dark: '#310034', darkText: '#FFEC9C', overlay: '#000000' },
    art: {
      cover: '', section: U('2025/01/01-20.png'), closing: '',
      tint: '#310034D9', coverTint: '#50034D', coverText: '#FFEC9C', card: '#FFFFFF14', cardText: '#FFEC9C', namesColor: '#FFEC9C', guestColor: '#FFFFFF',
    },
  }),
  'standar-40': def({
    id: 'standar-40', name: 'Standar 40 — Merah Kertas',
    fonts: { eyebrow: 'robotoCondensed', title: 'oleo', names: 'oleo', body: 'robotoCondensed' },
    colors: { bg: '#FBF6EE', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#E7535E', onPrimary: '#FFFFFF', heading: '#E7535E', text: '#54595F', dark: '#E7535E', darkText: '#F6D394', overlay: '#E7535E' },
    radius: 4, buttonRadius: 3,
    art: {
      cover: '', section: U('2025/01/paper-2.png'), closing: '',
      tint: '#FFFFFF4D', coverTint: '#E7535E', coverText: '#F6D394', card: '#FFFFFF26', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#F6D394',
    },
  }),
  'standar-41': def({
    id: 'standar-41', name: 'Standar 41 — Pink Toska',
    fonts: { eyebrow: 'oldStandard', title: 'elsieSwash', names: 'elsieSwash', body: 'robotoCondensed' },
    colors: { bg: '#FFFFFF', alt: '#FFF0F4', surface: '#FFFFFF', primary: '#E95A6F', onPrimary: '#FFFFFF', heading: '#E95A6F', text: '#4D9A92', dark: '#F1A4BC', darkText: '#FFFFFF', overlay: '#E95A6F' },
    buttonRadius: 999,
    art: {
      cover: U('2025/01/02-25.png'), section: U('2025/01/03-15.png'), closing: U('2025/01/02-25.png'),
      tint: '#FFFFFF99', coverText: '#4D9A92', card: '#FFFFFFB3', cardText: '#4D9A92', namesColor: '#E95A6F', guestColor: '#E95A6F',
    },
  }),
  'standar-42': def({
    id: 'standar-42', name: 'Standar 42 — Sage Navy',
    fonts: { eyebrow: 'oldStandard', title: 'elsieSwash', names: 'elsieSwash', body: 'barlow' },
    colors: { bg: '#C2D5CF', alt: '#D6E4DF', surface: '#FFFFFF', primary: '#3D4359', onPrimary: '#FFFFFF', heading: '#3D4359', text: '#3D4359', dark: '#3D4359', darkText: '#FFFFFF', overlay: '#3D4359' },
    radius: 4, buttonRadius: 999,
    art: {
      cover: U('2025/01/01-21.png'), section: '', closing: U('2025/01/01-21.png'),
      tint: '#00000000', coverTint: '#C2D5CFB3', coverText: '#3D4359', card: '#FFFFFF80', cardText: '#3D4359', namesColor: '#A0764E', guestColor: '#3D4359',
      coverEmblem: { src: U('2024/12/WDP-08-FACELESS.png'), width: '200px' },
    },
  }),
  'standar-43': def({
    id: 'standar-43', name: 'Standar 43 — Mauve Pink',
    fonts: { eyebrow: 'times', title: 'greatVibes', names: 'oleo', body: 'robotoCondensed' },
    colors: { bg: '#665656', alt: '#5A4B4B', surface: '#736262', primary: '#F9C5D1', onPrimary: '#665656', heading: '#F9C5D1', text: '#FFFFFF', dark: '#4E4040', darkText: '#FFFFFF', overlay: '#000000' },
    art: {
      cover: U('2025/01/pexels-photo-372225.jpeg'), section: '', closing: U('2025/01/pexels-photo-372225.jpeg'),
      tint: '#00000000', coverTint: '#66565699', coverText: '#FFFFFF', card: '#00000033', cardText: '#FFFFFF', namesColor: '#F9C5D1', guestColor: '#F9C5D1',
    },
  }),
}

export const STANDAR_PRESET_IDS = Object.keys(STANDAR_PRESETS)
