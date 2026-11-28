/**
 * Motif batik Mega Mendung (awan berlapis khas Cirebon), digambar ulang:
 * satu bentuk awan ditumpuk dengan stroke yang makin tipis dan warna
 * bergantian, lalu bagian dalamnya diisi — hasilnya garis kontur berlapis.
 * `id` wajib unik per halaman karena dipakai sebagai id <pattern>/<path>.
 */

// Bentuk awan dalam kotak ±200×110
const CLOUD_PATH =
  'M32 96 C8 96 6 62 34 62 C32 36 66 28 80 48 C88 18 140 16 146 46 C166 30 198 50 180 78 C196 92 176 108 156 98 C136 112 108 108 96 98 C78 112 46 110 32 96 Z'
const CURL_PATH = 'M62 86 C58 70 82 64 88 78 C92 88 78 92 74 84'

/** Lebar stroke dari lapisan terluar ke dalam */
const LAYERS = [30, 24, 18, 12, 6]

export type CloudPalette = {
  /** 5 warna lapisan, dari terluar ke terdalam */
  bands: string[]
  /** Warna isi awan */
  fill: string
  /** Warna ulir di tengah */
  curl: string
}

export const PALETTE_LIGHT: CloudPalette = {
  bands: ['#F3DC8E', '#FFF7DB', '#E8C24A', '#FFF7DB', '#D4A017'],
  fill: '#FFF1C2',
  curl: '#C99416',
}

export const PALETTE_DARK: CloudPalette = {
  bands: ['#5A3A0E', '#3A2508', '#8A5E14', '#3A2508', '#C99416'],
  fill: '#4A300B',
  curl: '#E2B21C',
}

function Cloud({ palette, x = 0, y = 0, scale = 1, flip = false }: { palette: CloudPalette; x?: number; y?: number; scale?: number; flip?: boolean }) {
  const transform = `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})${flip ? ' translate(-200 0)' : ''}`
  return (
    <g transform={transform} strokeLinejoin="round">
      {LAYERS.map((w, i) => (
        <path key={w} d={CLOUD_PATH} fill="none" stroke={palette.bands[i]} strokeWidth={w} />
      ))}
      <path d={CLOUD_PATH} fill={palette.fill} />
      <path d={CURL_PATH} fill="none" stroke={palette.curl} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  )
}

/** Satu gugus awan (2–3 awan bertumpuk) sebagai aksen besar. */
export function MegaMendung({
  palette = PALETTE_LIGHT,
  className = '',
  style,
}: {
  palette?: CloudPalette
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-20 -20 420 300"
      className={`pointer-events-none absolute ${className}`}
      style={style}
    >
      <Cloud palette={palette} x={150} y={0} scale={1.15} flip />
      <Cloud palette={palette} x={0} y={70} scale={1.35} />
      <Cloud palette={palette} x={200} y={150} scale={0.85} />
    </svg>
  )
}

/** Awan yang berulang sebagai latar penuh. */
export function MegaMendungPattern({
  id,
  palette = PALETTE_LIGHT,
  opacity = 1,
  className = '',
  style,
}: {
  id: string
  palette?: CloudPalette
  opacity?: number
  className?: string
  style?: React.CSSProperties
}) {
  // Awan B diulang di posisi geser supaya tidak terpotong di tepi tile
  const b = [[170, 115], [-130, 115], [170, -85], [-130, -85]]
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity, ...style }}
    >
      <defs>
        <pattern id={id} width="300" height="200" patternUnits="userSpaceOnUse">
          <Cloud palette={palette} x={20} y={15} scale={0.9} />
          {b.map(([x, y]) => (
            <Cloud key={`${x}-${y}`} palette={palette} x={x} y={y} scale={0.9} flip />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
