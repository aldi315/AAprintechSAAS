/**
 * Tema warna backoffice (admin & dashboard) — aman diimpor dari client component.
 * Super Admin memilih warna aksen dan gaya sidebar; semua token turunan dihitung dengan color-mix().
 */

export const THEME_KEYS = {
  accent: 'dashboard.accent',
  sidebar: 'dashboard.sidebar',
} as const

export type SidebarStyle = 'dark' | 'light'
export type DashboardTheme = { accent: string; sidebar: SidebarStyle }

export const DEFAULT_ACCENT = '#E2B21C'
export const DEFAULT_THEME: DashboardTheme = { accent: DEFAULT_ACCENT, sidebar: 'dark' }

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: 'Emas', hex: DEFAULT_ACCENT },
  { name: 'Biru', hex: '#0A6CFF' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Zamrud', hex: '#059669' },
  { name: 'Ungu', hex: '#7C3AED' },
  { name: 'Mawar', hex: '#E11D48' },
  { name: 'Oranye', hex: '#EA580C' },
  { name: 'Grafit', hex: '#334155' },
]

const HEX = /^#[0-9a-f]{6}$/i

/** Normalisasi warna: hanya #RRGGBB yang diterima (mencegah CSS injection) */
export function normalizeHex(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim()
  const full = /^#[0-9a-f]{3}$/i.test(s) ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : s
  return HEX.test(full) ? full.toUpperCase() : null
}

export function parseTheme(raw: { accent?: string | null; sidebar?: string | null }): DashboardTheme {
  return {
    accent: normalizeHex(raw.accent) ?? DEFAULT_ACCENT,
    sidebar: raw.sidebar === 'light' ? 'light' : 'dark',
  }
}

/** Warna teks di atas aksen: gelap untuk aksen terang, putih untuk aksen gelap */
export function accentForeground(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  // bandingkan kontras terhadap putih vs hampir hitam
  return (L + 0.05) / (0.012 + 0.05) > 1.05 / (L + 0.05) ? '#1A1405' : '#FFFFFF'
}

const mix = (pct: number, base: string) => `color-mix(in oklab, var(--bo-accent) ${pct}%, ${base})`

/**
 * CSS yang menimpa token warna. Selector :root:not(.dark) / :root.dark sengaja lebih spesifik
 * daripada :root / .dark di globals.css. Hanya aktif selama tag <style> ini ada di halaman.
 */
export function themeCss(theme: DashboardTheme): string {
  const accent = normalizeHex(theme.accent) ?? DEFAULT_ACCENT
  const custom = accent !== DEFAULT_ACCENT
  const light: string[] = [`--bo-accent:${accent}`, `--bo-accent-fg:${accentForeground(accent)}`]
  const dark: string[] = [...light]

  if (custom) {
    const shared = [
      '--primary:var(--bo-accent)',
      '--primary-foreground:var(--bo-accent-fg)',
      '--ring:var(--bo-accent)',
      '--chart-1:var(--bo-accent)',
      '--bo-series-1:var(--bo-accent)',
      '--sidebar-primary:var(--bo-accent)',
      '--sidebar-primary-foreground:var(--bo-accent-fg)',
      '--sidebar-ring:var(--bo-accent)',
      '--sidebar-foreground:#D5DAE3',
      '--sidebar-accent-foreground:#FFFFFF',
    ]
    light.push(
      ...shared,
      '--foreground:#161B26',
      '--card-foreground:#161B26',
      '--popover-foreground:#161B26',
      `--background:${mix(5, '#F4F5F8')}`,
      '--card:#FFFFFF',
      '--popover:#FFFFFF',
      `--secondary:${mix(8, '#F1F2F5')}`,
      '--secondary-foreground:#161B26',
      `--muted:${mix(6, '#F1F2F5')}`,
      `--muted-foreground:${mix(10, '#5D6678')}`,
      `--accent:${mix(12, '#FFFFFF')}`,
      `--accent-foreground:${mix(70, '#000000')}`,
      `--border:${mix(10, '#E3E6EC')}`,
      `--input:${mix(10, '#E3E6EC')}`,
      `--bo-link:${mix(80, '#000000')}`,
      `--bo-series-2:${mix(55, '#1D2433')}`,
      `--bo-series-3:${mix(16, '#E3E6EC')}`,
      `--sidebar:${mix(14, '#0E1117')}`,
      `--sidebar-accent:${mix(20, '#171B24')}`,
      `--sidebar-border:${mix(14, '#232835')}`,
    )
    dark.push(
      ...shared,
      '--foreground:#E8EAEF',
      '--card-foreground:#E8EAEF',
      '--popover-foreground:#E8EAEF',
      `--background:${mix(5, '#0E1014')}`,
      `--card:${mix(4, '#161920')}`,
      `--popover:${mix(4, '#161920')}`,
      `--secondary:${mix(6, '#1C2028')}`,
      '--secondary-foreground:#E8EAEF',
      `--muted:${mix(6, '#1C2028')}`,
      `--muted-foreground:${mix(10, '#98A1B2')}`,
      `--accent:${mix(22, '#161920')}`,
      `--accent-foreground:${mix(55, '#FFFFFF')}`,
      `--border:${mix(12, '#272C36')}`,
      `--input:${mix(12, '#272C36')}`,
      `--bo-link:${mix(65, '#FFFFFF')}`,
      `--bo-series-2:${mix(40, '#FFFFFF')}`,
      `--bo-series-3:${mix(18, '#2A2F3A')}`,
      `--sidebar:${mix(8, '#0B0D11')}`,
      `--sidebar-accent:${mix(18, '#151820')}`,
      `--sidebar-border:${mix(10, '#1C2029')}`,
    )
  }

  if (theme.sidebar === 'light') {
    // Sidebar menyatu dengan bingkai putih (kartu), aksen lembut, teks aktif berwarna aksen
    const lightSidebar = [
      '--sidebar:var(--card)',
      '--sidebar-foreground:var(--muted-foreground)',
      '--sidebar-accent:var(--accent)',
      '--sidebar-accent-foreground:var(--foreground)',
      '--sidebar-border:var(--border)',
      '--bo-nav-active:var(--bo-link)',
      '--bo-side-card:var(--background)',
    ]
    light.push(...lightSidebar, '--bo-side-warn:#B45309')
    dark.push(...lightSidebar)
  }

  return `:root:not(.dark){${light.join(';')}}:root.dark{${dark.join(';')}}`
}
