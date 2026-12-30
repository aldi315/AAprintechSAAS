/**
 * SHARED LIB — Gaya per teks di undangan (font, warna, ukuran, dll).
 * Disimpan di props.textStyles tiap bagian: { [letak teks]: TextStyle }. Letak teks adalah jalur elemen
 * dari pembungkus bagian, mis. "div:1/h2:2", sehingga berlaku untuk semua template tanpa mengubah komponennya.
 */
export interface TextStyle {
  font?: string
  color?: string
  /** px */
  size?: number
  bold?: boolean
  italic?: boolean
  underline?: boolean
  transform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
  align?: 'left' | 'center' | 'right' | 'justify'
  /** Jarak antar huruf, px */
  spacing?: number
  /** Jarak antar baris, kelipatan ukuran huruf */
  lineHeight?: number
}

export type TextStyles = Record<string, TextStyle>

export const TEXT_LIMITS = {
  size: { min: 6, max: 160 },
  spacing: { min: -5, max: 30 },
  lineHeight: { min: 0.7, max: 4 },
} as const

const TRANSFORMS = ['none', 'uppercase', 'lowercase', 'capitalize']
const ALIGNS = ['left', 'center', 'right', 'justify']

export function textStylesOf(props: Record<string, unknown>): TextStyles {
  const raw = props.textStyles
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as TextStyles) : {}
}

/** Ubah gaya beberapa teks sekaligus; null mengembalikannya ke bawaan template */
export function withTextStyle<T extends { id: string; props: Record<string, unknown> }>(
  sections: T[], sectionId: string, paths: string[], change: TextStyle | null,
): T[] {
  return sections.map((s) => {
    if (s.id !== sectionId) return s
    const textStyles = { ...textStylesOf(s.props) }
    for (const path of paths) {
      const style: TextStyle = change ? { ...textStyles[path], ...change } : {}
      if (Object.values(style).some((v) => v !== undefined)) textStyles[path] = style
      else delete textStyles[path]
    }
    return { ...s, props: { ...s.props, textStyles } }
  })
}

/**
 * Elemen yang dihitung dalam letak teks. Hiasan kosong (latar, garis, gambar) dan ikon dilewati,
 * supaya letak teks tidak bergeser saat foto atau hiasan ditambah atau dihapus.
 */
export const COUNTED = ':not(:empty,svg)'

/** Selector CSS untuk satu teks; null bila letaknya tidak sah */
export function textSelector(sectionId: string, path: string): string | null {
  if (!/^[\w-]+$/.test(sectionId) || !/^[a-z][a-z0-9]*:\d+(\/[a-z][a-z0-9]*:\d+)*$/.test(path)) return null
  const steps = path.split('/').map((step) => step.replace(/:(\d+)$/, `:nth-child($1 of ${COUNTED})`))
  return `[id="section-${sectionId}"]>${steps.join('>')}`
}

const within = (value: unknown, { min, max }: { min: number; max: number }): value is number =>
  typeof value === 'number' && value >= min && value <= max

/** Isi customConfig bisa datang dari pelanggan, jadi hanya nilai yang dikenal yang menjadi CSS */
function declarations(style: TextStyle, fonts: Record<string, string>): string {
  const out: string[] = []
  const add = (prop: string, value: string | number) => out.push(`${prop}:${value}!important`)

  if (typeof style.font === 'string' && Object.hasOwn(fonts, style.font)) add('font-family', fonts[style.font])
  if (typeof style.color === 'string' && /^#[0-9a-f]{6}$/i.test(style.color)) add('color', style.color)
  if (within(style.size, TEXT_LIMITS.size)) add('font-size', `${style.size}px`)
  if (typeof style.bold === 'boolean') add('font-weight', style.bold ? 700 : 400)
  if (typeof style.italic === 'boolean') add('font-style', style.italic ? 'italic' : 'normal')
  if (typeof style.underline === 'boolean') add('text-decoration-line', style.underline ? 'underline' : 'none')
  if (TRANSFORMS.includes(style.transform as string)) add('text-transform', style.transform!)
  if (ALIGNS.includes(style.align as string)) add('text-align', style.align!)
  if (within(style.spacing, TEXT_LIMITS.spacing)) add('letter-spacing', `${style.spacing}px`)
  if (within(style.lineHeight, TEXT_LIMITS.lineHeight)) add('line-height', style.lineHeight)
  return out.join(';')
}

export function textStylesCss(sections: { id: string; props: object }[], fonts: Record<string, string>): string {
  const rules: string[] = []
  for (const section of sections) {
    for (const [path, style] of Object.entries(textStylesOf(section.props as Record<string, unknown>))) {
      const selector = textSelector(section.id, path)
      const body = selector && style && typeof style === 'object' ? declarations(style, fonts) : ''
      if (body) rules.push(`${selector}{${body}}`)
    }
  }
  // Untuk !important, layer paling awal yang menang: mengalahkan kelas Tailwind "!..." di layer utilities
  return rules.length ? `@layer theme{${rules.join('')}}` : ''
}
