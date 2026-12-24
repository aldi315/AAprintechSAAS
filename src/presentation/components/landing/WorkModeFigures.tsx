/** Tokoh kecil di bagan "Pilihan Mode Pengerjaan", digambar sebagai SVG. Hanya hiasan. */
const SKIN = '#F2C9A1'
const HAIR = '#3A2508'

export function CoupleFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden="true">
      {/* Mempelai pria */}
      <path d="M28 104 h30 l-2 56 h-10 l-3 -38 l-3 38 h-10 z" fill="#6B4A1D" />
      <path d="M26 162 h15 v4 h-17 z M45 162 h14 v4 h-14 z" fill="#24170A" />
      <path d="M22 70 q0 -12 12 -12 h18 q12 0 12 12 v38 h-42 z" fill="#FFFBEE" />
      <path d="M22 72 q-7 16 -3 34 l6 0 l3 -26 z" fill="#F3E7C8" />
      <circle cx="22" cy="108" r="4" fill={SKIN} />
      <path d="M39 57 h8 v7 l-4 4 l-4 -4 z" fill={SKIN} />
      <path d="M36 66 l7 4 l7 -4 v8 l-7 -4 l-7 4 z" fill="#A6720F" />
      <circle cx="43" cy="40" r="19" fill={SKIN} />
      <path d="M23 40 q-3 -24 20 -24 q23 0 20 24 q-4 -12 -14 -13 q-14 4 -26 13 z" fill={HAIR} />
      <circle cx="36" cy="43" r="2" fill={HAIR} /><circle cx="50" cy="43" r="2" fill={HAIR} />
      <path d="M38 50 q5 4 10 0" fill="none" stroke="#9A4B3C" strokeWidth="1.8" strokeLinecap="round" />
      {/* Mempelai wanita */}
      <path d="M72 96 h26 l12 68 h-50 z" fill="#C99416" />
      <path d="M68 76 q17 -10 34 0 l3 34 h-40 z" fill="#E9CF97" />
      <path d="M85 30 q21 0 21 24 q0 22 6 32 q-27 14 -54 0 q6 -10 6 -32 q0 -24 21 -24 z" fill="#D9B674" />
      <ellipse cx="85" cy="53" rx="14.5" ry="15.5" fill={SKIN} />
      <circle cx="79" cy="54" r="2" fill={HAIR} /><circle cx="91" cy="54" r="2" fill={HAIR} />
      <path d="M80.500 61 q4.500 4 9 0" fill="none" stroke="#9A4B3C" strokeWidth="1.8" strokeLinecap="round" />
      {/* Buket */}
      <path d="M80 108 l10 0 l-3 18 h-4 z" fill="#5E7D55" />
      {[[77, 104], [85, 99], [93, 104], [81, 109], [90, 109]].map(([x, y]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="5.500" fill="#FFF3CF" /><circle cx={x} cy={y} r="2" fill="#E2B21C" /></g>)}
    </svg>
  )
}

export function AdminFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 110" className={className} aria-hidden="true">
      <path d="M4 14 a9 9 0 0 1 9 -9 h20 a9 9 0 0 1 9 9 v7 a9 9 0 0 1 -9 9 h-9 l-8 8 v-8 h-3 a9 9 0 0 1 -9 -9 z" fill="#3A2508" />
      {[14, 23, 32].map((x) => <circle key={x} cx={x} cy="17.500" r="2.300" fill="#F2CF2E" />)}
      <path d="M44 104 q0 -34 32 -34 q32 0 32 34 z" fill="#3A2508" />
      <path d="M66 68 h20 l-10 16 z" fill="#FFFBEE" />
      <path d="M52 40 q-3 -30 24 -30 q27 0 24 30 l2 30 q-7 6 -12 0 h-28 q-6 6 -12 0 z" fill="#8A4F1E" />
      <circle cx="76" cy="44" r="19" fill={SKIN} />
      <path d="M56 42 q2 -22 22 -22 q18 0 19 22 q-9 -3 -14 -12 q-10 11 -27 12 z" fill="#8A4F1E" />
      <circle cx="69" cy="46" r="2" fill={HAIR} /><circle cx="83" cy="46" r="2" fill={HAIR} />
      <path d="M71 54 q5 4 10 0" fill="none" stroke="#9A4B3C" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M54 44 a22 22 0 0 1 44 0" fill="none" stroke="#24170A" strokeWidth="3.500" />
      <rect x="50" y="40" width="8" height="14" rx="4" fill="#E2B21C" /><rect x="94" y="40" width="8" height="14" rx="4" fill="#E2B21C" />
      <path d="M54 54 q2 9 13 9" fill="none" stroke="#24170A" strokeWidth="2" /><circle cx="68" cy="63" r="2.500" fill="#24170A" />
      <rect x="46" y="78" width="60" height="28" rx="4" fill="#FFF3CF" stroke="#A6720F" strokeWidth="1.500" /><circle cx="76" cy="92" r="4" fill="#E2B21C" />
      <rect x="38" y="104" width="76" height="5" rx="2.500" fill="#A6720F" />
    </svg>
  )
}

export function PhoneFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <path d="M76 26 l36 -16 l-13 34 l-7 -12 z M92 32 l20 -22" fill="#FFFBEE" stroke="#A6720F" strokeWidth="1.800" strokeLinejoin="round" />
      <path d="M70 54 q16 10 28 -4" fill="none" stroke="#A6720F" strokeWidth="1.800" strokeDasharray="3 4" strokeLinecap="round" />
      <path d="M14 120 q2 -28 16 -40 l30 10 q10 6 4 30 z" fill={SKIN} />
      <g transform="rotate(10 46 62)">
        <rect x="26" y="20" width="42" height="80" rx="8" fill="#24170A" /><rect x="29.500" y="24" width="35" height="72" rx="5" fill="#FFFBEE" />
        <rect x="29.500" y="24" width="35" height="30" rx="5" fill="#A6720F" />
        <path d="M47 47 l-6.500 -6.500 a4 4 0 0 1 6.500 -4.500 a4 4 0 0 1 6.500 4.500 z" fill="#FFF3CF" />
        <rect x="35" y="61" width="24" height="4" rx="2" fill="#3A2508" /><rect x="38" y="69" width="18" height="3.500" rx="1.700" fill="#D9C894" /><rect x="35" y="80" width="24" height="9" rx="4.500" fill="#E2B21C" />
      </g>
      <path d="M24 84 q-6 -14 2 -16 q6 0 8 12 z M66 84 q8 -12 13 -7 q3 6 -11 19 z" fill={SKIN} />
      <path d="M16 34 l-7 -7 a4.300 4.300 0 0 1 7 -5 a4.300 4.300 0 0 1 7 5 z" fill="#B4482F" />
    </svg>
  )
}
