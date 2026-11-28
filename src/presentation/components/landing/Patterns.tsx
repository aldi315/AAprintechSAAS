/**
 * Pola dekoratif bertema undangan:
 * - sparkle: bintang kilau dan titik confetti, nuansa perayaan
 * - lattice: jaring belah ketupat halus seperti kertas pelapis amplop undangan
 * `id` wajib unik per halaman karena dipakai sebagai id <pattern>.
 */

type PatternProps = {
  id: string
  color: string
  opacity?: number
  className?: string
  style?: React.CSSProperties
}

/** Bintang empat sudut dengan sisi melengkung ke dalam */
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`

const SPARKLES = [
  { x: 18, y: 22, r: 7 },
  { x: 92, y: 14, r: 3.5 },
  { x: 66, y: 64, r: 9 },
  { x: 128, y: 92, r: 4.5 },
  { x: 30, y: 118, r: 5 },
  { x: 104, y: 138, r: 7 },
]

const DOTS = [
  { x: 52, y: 30, r: 1.6 },
  { x: 140, y: 40, r: 1.2 },
  { x: 12, y: 74, r: 1.4 },
  { x: 100, y: 96, r: 1.8 },
  { x: 70, y: 124, r: 1.2 },
  { x: 146, y: 150, r: 1.5 },
]

function PatternSvg({ id, opacity = 1, className = '', style, width, height, children }: Omit<PatternProps, 'color'> & {
  width: number
  height: number
  children: React.ReactNode
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity, ...style }}
    >
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          {children}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

export function SparklePattern({ color, ...props }: PatternProps) {
  return (
    <PatternSvg {...props} width={160} height={160}>
      <g fill={color}>
        {SPARKLES.map((s) => <path key={`${s.x}-${s.y}`} d={star(s.x, s.y, s.r)} />)}
        {DOTS.map((d) => <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} />)}
      </g>
    </PatternSvg>
  )
}

export function LatticePattern({ color, ...props }: PatternProps) {
  return (
    <PatternSvg {...props} width={36} height={36}>
      <path d="M0 18 L18 0 L36 18 L18 36 Z" fill="none" stroke={color} strokeWidth="0.8" />
      <circle cx="18" cy="18" r="1.3" fill={color} />
      <circle cx="0" cy="0" r="1.6" fill={color} />
      <circle cx="36" cy="0" r="1.6" fill={color} />
      <circle cx="0" cy="36" r="1.6" fill={color} />
      <circle cx="36" cy="36" r="1.6" fill={color} />
    </PatternSvg>
  )
}

/** Cahaya lembut berbentuk lingkaran untuk aksen gradasi */
export function Glow({ color, className = '' }: { color: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={{ background: `radial-gradient(circle, ${color} 0%, transparent 70%)` }}
    />
  )
}
