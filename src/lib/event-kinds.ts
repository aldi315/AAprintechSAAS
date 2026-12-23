/**
 * Jenis acara undangan, ditentukan dari nama template (tanpa kolom database baru).
 *
 * Acara pasangan (pernikahan, lamaran, anniversary) memakai dua nama:
 * groomName & brideName. Acara satu orang (ulang tahun, khitan, aqiqah,
 * bridal shower, wisuda, seminar, rapat, …) memakai groomName sebagai nama utama dan brideName kosong.
 * File ini murni data agar bisa dipakai server, client, maupun seed.
 */
export type EventKind = 'wedding' | 'engagement' | 'anniversary' | 'birthday' | 'khitanan' | 'aqiqah' | 'bridal-shower' | 'wisuda' | 'walimatussafar' | 'acara'

export interface EventKindInfo {
  key: EventKind
  /** Nama acara untuk tampilan, mis. "Ulang Tahun" */
  label: string
  /** true = satu nama (groomName), brideName dikosongkan */
  single: boolean
  /** Label & contoh kolom nama di form */
  nameLabel: string
  namePlaceholder: string
  /** Kolom nama kedua (hanya acara pasangan) */
  name2Label?: string
  name2Placeholder?: string
  /** Judul acara di kalender, mis. "Ulang Tahun Levi" */
  calendarTitle: (names: string) => string
  metaTitle: (short: string) => string
  metaDescription: (full: string) => string
}

const COUPLE = {
  single: false,
  nameLabel: 'Nama Mempelai Pria',
  namePlaceholder: 'Andi Pratama',
  name2Label: 'Nama Mempelai Wanita',
  name2Placeholder: 'Sinta Maharani',
} as const

export const EVENT_KINDS: Record<EventKind, EventKindInfo> = {
  wedding: {
    ...COUPLE, key: 'wedding', label: 'Pernikahan',
    calendarTitle: (n) => `Pernikahan ${n}`,
    metaTitle: (n) => `The Wedding of ${n}`,
    metaDescription: (n) => `Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di pernikahan ${n}.`,
  },
  engagement: {
    ...COUPLE, key: 'engagement', label: 'Lamaran',
    nameLabel: 'Nama Calon Mempelai Pria', name2Label: 'Nama Calon Mempelai Wanita',
    calendarTitle: (n) => `Lamaran ${n}`,
    metaTitle: (n) => `The Engagement of ${n}`,
    metaDescription: (n) => `Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di acara lamaran ${n}.`,
  },
  anniversary: {
    ...COUPLE, key: 'anniversary', label: 'Anniversary',
    nameLabel: 'Nama Suami', name2Label: 'Nama Istri',
    calendarTitle: (n) => `Anniversary ${n}`,
    metaTitle: (n) => `Wedding Anniversary ${n}`,
    metaDescription: (n) => `Dengan penuh syukur, kami mengundang Anda untuk merayakan ulang tahun pernikahan ${n}.`,
  },
  birthday: {
    key: 'birthday', label: 'Ulang Tahun', single: true,
    nameLabel: 'Nama yang Berulang Tahun', namePlaceholder: 'Levi Ana',
    calendarTitle: (n) => `Ulang Tahun ${n}`,
    metaTitle: (n) => `Happy Birthday ${n}`,
    metaDescription: (n) => `Kamu diundang ke pesta ulang tahun ${n}! Datang dan rayakan bersama kami.`,
  },
  khitanan: {
    key: 'khitanan', label: 'Khitanan', single: true,
    nameLabel: 'Nama Anak', namePlaceholder: 'Dio Achmad',
    calendarTitle: (n) => `Walimatul Khitan ${n}`,
    metaTitle: (n) => `Walimatul Khitan ${n}`,
    metaDescription: (n) => `Dengan memohon rahmat & ridha Allah SWT, kami mengundang Anda untuk hadir di acara tasyakuran khitan ${n}.`,
  },
  aqiqah: {
    key: 'aqiqah', label: 'Aqiqah', single: true,
    nameLabel: 'Nama Anak', namePlaceholder: 'Dio Achmad',
    calendarTitle: (n) => `Aqiqah ${n}`,
    metaTitle: (n) => `Tasyakuran Aqiqah ${n}`,
    metaDescription: (n) => `Dengan penuh syukur, kami mengundang Anda untuk hadir di acara tasmiyah & aqiqah ${n}.`,
  },
  'bridal-shower': {
    key: 'bridal-shower', label: 'Bridal Shower', single: true,
    nameLabel: 'Nama Calon Pengantin', namePlaceholder: 'Levi Ana',
    calendarTitle: (n) => `Bridal Shower ${n}`,
    metaTitle: (n) => `Bridal Shower ${n}`,
    metaDescription: (n) => `You're cordially invited to the bridal shower of ${n}.`,
  },
  wisuda: {
    key: 'wisuda', label: 'Syukuran Wisuda', single: true,
    nameLabel: 'Nama Wisudawan/ti', namePlaceholder: 'Levi Ana, S.Pd',
    calendarTitle: (n) => `Syukuran Wisuda ${n}`,
    metaTitle: (n) => `Syukuran Wisuda ${n}`,
    metaDescription: (n) => `Dengan penuh syukur, kami mengundang Anda untuk hadir di syukuran wisuda ${n}.`,
  },
  walimatussafar: {
    key: 'walimatussafar', label: 'Walimatussafar', single: true,
    nameLabel: 'Nama yang Berangkat', namePlaceholder: 'Muhammad Levidio',
    calendarTitle: (n) => `Walimatussafar ${n}`,
    metaTitle: (n) => `Walimatussafar ${n}`,
    metaDescription: (n) => `Dengan memohon doa restu, kami mengundang Anda untuk hadir di acara walimatussafar ${n}.`,
  },
  acara: {
    key: 'acara', label: 'Acara Umum', single: true,
    nameLabel: 'Nama Acara', namePlaceholder: 'Seminar Digital Marketing',
    calendarTitle: (n) => n,
    metaTitle: (n) => `Undangan ${n}`,
    metaDescription: (n) => `Kami mengundang Anda untuk hadir di acara ${n}.`,
  },
}

const PATTERNS: [RegExp, EventKind][] = [
  [/^Engagement\b/i, 'engagement'],
  [/^Anniversary\b/i, 'anniversary'],
  [/^Birthday\b/i, 'birthday'],
  [/^Khitanan\b/i, 'khitanan'],
  [/^Aqiqah\b/i, 'aqiqah'],
  [/^Bridal Shower\b/i, 'bridal-shower'],
  [/^Wisuda Mahasiswa\b/i, 'wisuda'],
  [/^Walimatussafar\b/i, 'walimatussafar'],
  [/^(Event|Kajian Islami|Kantor Formal|Kelulusan Sekolah|Pengukuhan Guru Besar|Rapat Formal|Reuni|Wisuda Kampus)\b/i, 'acara'],
]

export function eventKindOf(templateName: string | null | undefined): EventKindInfo {
  const name = templateName ?? ''
  const hit = PATTERNS.find(([re]) => re.test(name))
  return EVENT_KINDS[hit ? hit[1] : 'wedding']
}

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name

/** Nama untuk ditampilkan: "Andi & Sinta" (pasangan) atau "Levi" (satu orang) */
export function displayNames(groomName: string, brideName: string, opts: { full?: boolean } = {}) {
  const g = opts.full ? groomName.trim() : first(groomName)
  const b = opts.full ? brideName.trim() : first(brideName)
  return b ? `${g} & ${b}` : g
}

/** Gabung nama yang terisi: "Sinta & Andi", atau "Levi Ana" bila nama kedua kosong */
export const joinNames = (...names: (string | null | undefined)[]) =>
  names.map((n) => (n ?? '').trim()).filter(Boolean).join(' & ')
