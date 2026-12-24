/**
 * Gambar kecil di kartu fitur: dashboard di laptop dan hasilnya di HP.
 * Digambar sebagai SVG (bukan tangkapan layar) supaya tajam di semua ukuran. Isinya hanya hiasan;
 * penjelasannya ada di teks kartu.
 */
const INK = '#3A2508'
const GOLD = '#E2B21C'
const DEEP = '#A6720F'
const CREAM = '#FFF3CF'
const MUTED = '#8A7757'
const LINE = '#EADDBB'

function Scene({ id, menu, screen, phone }: { id: string; menu: number; screen: React.ReactNode; phone: React.ReactNode }) {
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden="true" fontFamily="inherit">
      <defs>
        <clipPath id={`${id}-laptop`}><rect x="4" y="12" width="186" height="112" rx="8" /></clipPath>
        <clipPath id={`${id}-phone`}><rect x="177" y="29" width="53" height="102" rx="6" /></clipPath>
      </defs>
      <ellipse cx="128" cy="72" rx="110" ry="64" fill={GOLD} opacity="0.55" />
      <g clipPath={`url(#${id}-laptop)`}>
        <rect x="4" y="12" width="186" height="112" fill="#fff" />
        <rect x="4" y="12" width="24" height="112" fill="#2E1D08" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="9" y={24 + i * 13} width="14" height="4" rx="2" fill={i === menu ? GOLD : '#7A6238'} />
        ))}
        {screen}
      </g>
      <rect x="4" y="12" width="186" height="112" rx="8" fill="none" stroke={INK} strokeOpacity="0.18" />
      <rect x="173" y="25" width="61" height="110" rx="10" fill={INK} />
      <g clipPath={`url(#${id}-phone)`}>
        <rect x="177" y="29" width="53" height="102" fill="#FFFBEE" />
        {phone}
      </g>
    </svg>
  )
}

const T = ({ x, y, size = 8, bold, fill = INK, middle, children }: { x: number; y: number; size?: number; bold?: boolean; fill?: string; middle?: boolean; children: string }) => (
  <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} textAnchor={middle ? 'middle' : undefined}>{children}</text>
)
const Bar = ({ x, y, w, fill = LINE, h = 4 }: { x: number; y: number; w: number; fill?: string; h?: number }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />
const Couple = ({ y, fill = INK }: { y: number; fill?: string }) => <><T x={203.5} y={y} size={10} bold middle fill={fill}>Raka</T><T x={203.5} y={y + 11} size={10} bold middle fill={fill}>&amp; Ayu</T></>
const Check = ({ x, y, stroke = '#fff' }: { x: number; y: number; stroke?: string }) => <path d={`M${x - 2.5} ${y} l2 2 l3.5 -4`} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

function FullScene() {
  const rows = [['Galeri', true], ['Peta', true], ['Musik', true], ['Cerita', false]] as const
  return (
    <Scene
      id="fitur-lengkap" menu={1}
      screen={<>
        <T x={38} y={28} size={9} bold>Isi undangan</T>
        {rows.map(([label, on], i) => (
          <g key={label} transform={`translate(38 ${35 + i * 21})`}>
            <rect width="126" height="17" rx="5" fill={on ? CREAM : '#F5F1E6'} />
            <T x={8} y={11.5} fill={on ? INK : '#A3957B'}>{label}</T>
            <rect x="101" y="4" width="18" height="9" rx="4.5" fill={on ? DEEP : '#D6CBB2'} />
            <circle cx={on ? 114.5 : 105.5} cy="8.5" r="3.2" fill="#fff" />
          </g>
        ))}
      </>}
      phone={<>
        <rect x="177" y="29" width="53" height="34" fill={DEEP} /><T x={203.5} y={49} bold middle fill="#fff">Raka &amp; Ayu</T>
        {[0, 1, 2].map((i) => <rect key={i} x={181 + i * 15.5} y="68" width="14" height="16" rx="2" fill={[GOLD, '#D9A05B', '#C98C6B'][i]} />)}
        <rect x="181" y="89" width="45" height="20" rx="3" fill="#E4E9D6" /><path d="M181 104 l14 -8 l12 6 l19 -10" stroke="#9DAF82" fill="none" strokeWidth="2" /><circle cx="205" cy="97" r="3" fill="#B4482F" />
        <rect x="181" y="114" width="45" height="10" rx="5" fill={INK} /><path d="M202 116.5 v5 l4 -2.5 z" fill="#fff" />
      </>}
    />
  )
}

function StatsScene() {
  const tiles = [['248', 'Kunjungan'], ['132', 'RSVP'], ['57', 'Ucapan']]
  return (
    <Scene
      id="statistik" menu={0}
      screen={<>
        <T x={38} y={28} size={9} bold>Ringkasan</T>
        {tiles.map(([n, label], i) => (
          <g key={label} transform={`translate(${38 + i * 44} 35)`}>
            <rect width="41" height="34" rx="5" fill={CREAM} /><T x={5} y={17} size={13} bold>{n}</T><T x={5} y={28} size={6.4} fill={MUTED}>{label}</T>
          </g>
        ))}
        <T x={38} y={84}>Jawaban tamu</T>
        <Bar x={38} y={89} w={126} h={8} /><Bar x={38} y={89} w={92} h={8} fill={DEEP} />
        {[['Hadir', DEEP], ['Belum', '#D9C894']].map(([label, c], i) => <g key={label}><circle cx={41 + i * 42} cy="107" r="3" fill={c} /><T x={47 + i * 42} y={110} fill={MUTED}>{label}</T></g>)}
      </>}
      phone={<>
        <circle cx="203.5" cy="66" r="18" fill="none" stroke={LINE} strokeWidth="7" />
        <circle cx="203.5" cy="66" r="18" fill="none" stroke={DEEP} strokeWidth="7" strokeDasharray="82 114" transform="rotate(-90 203.5 66)" />
        <T x={203.5} y={69} size={9} bold middle>72%</T><T x={203.5} y={101} middle>akan hadir</T><Bar x={187} y={109} w={33} /><Bar x={192} y={117} w={23} />
      </>}
    />
  )
}

function EditScene() {
  return (
    <Scene
      id="edit-sendiri" menu={2}
      screen={<>
        <T x={38} y={28} size={9} bold>Profil mempelai</T>
        {['Raka', 'Ayu'].map((name, i) => (
          <g key={name} transform={`translate(38 ${35 + i * 26})`}>
            <rect width="80" height="19" rx="5" fill="#fff" stroke={i ? GOLD : LINE} strokeWidth={i ? 1.6 : 1} /><T x={7} y={12.5}>{name}</T>
            {i === 1 && <rect x="24" y="5" width="1.2" height="9" fill={INK} />}
          </g>
        ))}
        <rect x="124" y="35" width="40" height="45" rx="5" fill="#EBC9A0" /><circle cx="144" cy="52" r="7" fill="#7A4E1A" /><path d="M130 80 a14 14 0 0 1 28 0 z" fill="#7A4E1A" />
        <rect x="38" y="92" width="56" height="17" rx="8.5" fill={GOLD} /><T x={66} y={103.5} bold middle>Simpan</T>
        <path d="M112 90 l0 14 l4 -4 l6 0 z" fill={INK} stroke="#fff" />
      </>}
      phone={<>
        <rect x="177" y="29" width="53" height="102" fill="#FBEBD3" /><circle cx="203.5" cy="58" r="17" fill="#EBC9A0" stroke="#fff" strokeWidth="2" />
        <circle cx="203.5" cy="53" r="6" fill="#7A4E1A" /><path d="M192 69 a11.5 11.5 0 0 1 23 0 z" fill="#7A4E1A" /><Couple y={90} /><Bar x={190} y={110} w={27} fill={GOLD} /><Bar x={186} y={118} w={35} fill="#E3CDA4" />
      </>}
    />
  )
}

function SendScene() {
  return (
    <Scene
      id="kirim-undangan" menu={3}
      screen={<>
        <T x={38} y={28} size={9} bold>Teks pengantar</T>
        <rect x="38" y="35" width="126" height="55" rx="5" fill="#FFFDF6" stroke={LINE} />
        <T x={45} y={47}>Kepada Yth.</T><rect x="45" y="52" width="34" height="12" rx="3" fill={GOLD} opacity="0.55" /><T x={48} y={61} bold>[nama]</T>
        <Bar x={45} y={70} w={104} /><Bar x={45} y={79} w={72} />
        <rect x="38" y="97" width="72" height="17" rx="8.5" fill="#128C4A" /><T x={74} y={108.5} bold middle fill="#fff">WhatsApp</T>
      </>}
      phone={<>
        <rect x="177" y="29" width="53" height="102" fill="#EFE7DA" /><rect x="177" y="29" width="53" height="14" fill="#128C4A" /><T x={182} y={39} size={7} bold fill="#fff">Budi</T>
        <rect x="181" y="49" width="45" height="72" rx="5" fill="#DDF5CF" /><rect x="184" y="52" width="39" height="30" rx="3" fill={DEEP} /><T x={203.5} y={69.5} size={6} bold middle fill="#fff">Raka &amp; Ayu</T>
        <T x={184} y={93} size={7} bold>Yth. Budi</T><Bar x={184} y={98} w={37} fill="#B5D9A2" /><Bar x={184} y={105} w={28} fill="#B5D9A2" /><Bar x={184} y={112} w={33} fill="#6FA7C9" />
      </>}
    />
  )
}

const COVERS = [['#F6E3E0', '#A34E5B'], ['#22372B', '#E3CB8F'], ['#FFF3CF', '#8A5A12'], ['#DDE7EF', '#355070'], ['#2B1B2E', '#E8B7C8'], ['#F3EEE4', '#4C4637']]

function ThemeScene() {
  return (
    <Scene
      id="ubah-tema" menu={4}
      screen={<>
        <T x={38} y={28} size={9} bold>Pilih template</T>
        {COVERS.map(([bg, ink], i) => (
          <g key={bg} transform={`translate(${38 + (i % 3) * 43} ${35 + Math.floor(i / 3) * 42})`}>
            <rect width="37" height="37" rx="5" fill={bg} stroke={i === 1 ? GOLD : LINE} strokeWidth={i === 1 ? 2.5 : 1} />
            <T x={18.5} y={18} size={8} bold middle fill={ink}>R &amp; A</T><Bar x={11} y={24} w={15} h={2.5} fill={ink} />
          </g>
        ))}
        <circle cx="118" cy="37" r="6" fill={DEEP} /><Check x={117.5} y={37} />
      </>}
      phone={<><rect x="177" y="29" width="53" height="102" fill={COVERS[1][0]} /><rect x="182" y="34" width="43" height="92" rx="20" fill="none" stroke={COVERS[1][1]} /><Couple y={76} fill={COVERS[1][1]} /><Bar x={192} y={96} w={23} h={3} fill={COVERS[1][1]} /></>}
    />
  )
}

function CustomScene() {
  return (
    <Scene
      id="custom" menu={2}
      screen={<>
        <T x={38} y={28} size={9} bold>Warna</T>
        {['#A34E5B', '#E2B21C', '#4F7358', '#355070', '#6D597A'].map((c, i) => <g key={c}>{i === 0 && <circle cx="47" cy="43" r="10.5" fill="none" stroke={INK} strokeWidth="1.5" />}<circle cx={47 + i * 26} cy="43" r="8" fill={c} /></g>)}
        <T x={38} y={71} size={9} bold>Huruf</T>
        {[['Georgia, serif', 'normal'], ['Georgia, serif', 'italic'], ['Arial, sans-serif', 'normal']].map(([family, style], i) => (
          <g key={i} transform={`translate(${38 + i * 43} 78)`}>
            <rect width="37" height="33" rx="5" fill={i === 1 ? CREAM : '#fff'} stroke={i === 1 ? GOLD : LINE} strokeWidth={i === 1 ? 2 : 1} />
            <text x="18.5" y="22" fontSize="17" textAnchor="middle" fill={INK} fontFamily={family} fontStyle={style}>Aa</text>
          </g>
        ))}
      </>}
      phone={<>
        <rect x="177" y="29" width="53" height="102" fill="#FBEFEF" /><circle cx="177" cy="29" r="24" fill="#A34E5B" opacity="0.85" /><circle cx="230" cy="131" r="28" fill="#A34E5B" opacity="0.85" />
        <text x="203.5" y="76" fontSize="13" fontStyle="italic" textAnchor="middle" fill="#A34E5B" fontFamily="Georgia, serif">Raka</text><text x="203.5" y="90" fontSize="13" fontStyle="italic" textAnchor="middle" fill="#A34E5B" fontFamily="Georgia, serif">&amp; Ayu</text>
      </>}
    />
  )
}

function ExportScene() {
  const file = (x: number, y: number, color: string, label: string) => (
    <g transform={`translate(${x} ${y})`}><path d="M0 4 a4 4 0 0 1 4 -4 h20 l10 10 v28 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 z" fill="#fff" stroke={color} strokeWidth="1.5" /><path d="M24 0 v10 h10" fill="none" stroke={color} strokeWidth="1.5" /><rect x="-3" y="19" width="32" height="14" rx="3" fill={color} /><T x={13} y={29} bold middle fill="#fff">{label}</T></g>
  )
  return (
    <Scene
      id="export-file" menu={3}
      screen={<>
        <T x={38} y={28} size={9} bold>Daftar RSVP</T>
        <rect x="38" y="35" width="126" height="13" rx="3" fill="#F2E3B3" /><T x={43} y={44} size={7} bold>Nama tamu</T><T x={112} y={44} size={7} bold>Status</T>
        {[['Budi', 'Hadir'], ['Sari', 'Hadir'], ['Dimas', 'Mungkin'], ['Lestari', 'Hadir']].map(([n, s], i) => <g key={n}><T x={43} y={60 + i * 16}>{n}</T><T x={112} y={60 + i * 16} fill={s === 'Hadir' ? '#2F6B4F' : DEEP}>{s}</T><rect x="38" y={65 + i * 16} width="126" height="0.8" fill={LINE} /></g>)}
      </>}
      phone={<>{file(188, 34, '#1E7145', 'Excel')}{file(188, 84, '#B4382B', 'PDF')}</>}
    />
  )
}

function GuideScene() {
  return (
    <Scene
      id="panduan" menu={0}
      screen={<>
        <T x={38} y={28} size={9} bold>Mulai di sini</T>
        {['Buat undangan', 'Tambahkan tamu', 'Terbitkan'].map((step, i) => (
          <g key={step} transform={`translate(38 ${36 + i * 26})`}>
            <rect width="126" height="21" rx="5" fill={i === 1 ? CREAM : '#fff'} stroke={i === 1 ? GOLD : LINE} />
            <circle cx="13" cy="10.5" r="6.5" fill={i === 0 ? '#2F6B4F' : i === 1 ? GOLD : LINE} />
            {i === 0 ? <Check x={12.5} y={10.5} /> : <T x={13} y={13.4} bold middle>{String(i + 1)}</T>}
            <T x={26} y={13.5} fill={i === 0 ? MUTED : INK}>{step}</T>
          </g>
        ))}
      </>}
      phone={<>
        <rect x="177" y="29" width="53" height="102" fill="#EFE7DA" /><rect x="177" y="29" width="53" height="14" fill="#128C4A" /><T x={182} y={39} size={7} bold fill="#fff">Admin</T>
        <rect x="189" y="51" width="37" height="19" rx="5" fill="#DDF5CF" /><Bar x={193} y={56} w={28} fill="#B5D9A2" /><Bar x={193} y={63} w={19} fill="#B5D9A2" />
        <rect x="181" y="77" width="41" height="26" rx="5" fill="#fff" /><T x={185} y={88} size={7}>Siap, kami</T><T x={185} y={97} size={7}>bantu ya</T>
      </>}
    />
  )
}

export const SCENES = { full: FullScene, stats: StatsScene, edit: EditScene, send: SendScene, theme: ThemeScene, custom: CustomScene, file: ExportScene, guide: GuideScene }
