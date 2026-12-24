'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react'
import { buildBook, type Fold, type PrintPage, type Side } from '@/lib/print-design'

/** Satu langkah lihat: di layar lebar satu bukaan penuh, di HP satu sisi */
interface Step { view: number; focus: 'first' | 'second' | 'both' }
interface Turn { from: number; to: number }

const PAPER = '#FFFEFA'
/** Lebar minimum supaya dua sisi masih terbaca berdampingan */
const TWO_SIDES_FROM = 640

type Status = 'ready' | 'failed'

function SideImage({ side, fold, label, status, onStatus }: { side: Side; fold: Fold; label: string; status?: Status; onStatus: (url: string, s: Status) => void }) {
  if (status === 'failed') {
    return <span className="absolute inset-0 grid place-items-center p-4 text-center text-xs text-[#6B5A40]">Gambar tidak bisa dimuat. Muat ulang halaman ini.</span>
  }
  const half = side.part !== 'full'
  const across = fold === 'side'
  return (
    <>
      {!status && <span className="absolute inset-0 grid animate-pulse place-items-center text-sm text-[#6B5A40]">Memuat gambar…</span>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={side.url}
        alt={label}
        draggable={false}
        onLoad={() => onStatus(side.url, 'ready')}
        onError={() => onStatus(side.url, 'failed')}
        className="pointer-events-none absolute max-w-none select-none"
        style={{
          width: half && across ? '200%' : '100%',
          height: half && !across ? '200%' : '100%',
          left: side.part === 'second' && across ? '-100%' : 0,
          top: side.part === 'second' && !across ? '-100%' : 0,
        }}
      />
    </>
  )
}

/** Bayangan di dekat lipatan supaya terlihat sebagai kertas, bukan gambar datar */
const crease = (which: 'first' | 'second', fold: Fold) => {
  const to = fold === 'side' ? (which === 'first' ? 'left' : 'right') : which === 'first' ? 'top' : 'bottom'
  return `linear-gradient(to ${to}, rgba(58,37,8,0.22) 0%, rgba(58,37,8,0.06) 5%, transparent 14%)`
}

function Leaf({ angle, fold, front, back, size, zIndex }: {
  angle: MotionValue<number>; fold: Fold; front: React.ReactNode; back: React.ReactNode; size: { w: number; h: number }; zIndex: number
}) {
  const across = fold === 'side'
  const rotate = useTransform(angle, (a) => (across ? `rotateY(${-a}deg)` : `rotateX(${a}deg)`))
  // Paling gelap saat lembar berdiri tegak
  const shade = useTransform(angle, (a) => Math.sin((a * Math.PI) / 180) * 0.32)
  const face = 'absolute inset-0 overflow-hidden [backface-visibility:hidden]'
  return (
    <motion.div
      aria-hidden
      className="absolute [transform-style:preserve-3d] will-change-transform"
      style={{
        transform: rotate, width: size.w, height: size.h, zIndex,
        left: across ? size.w : 0, top: across ? 0 : size.h,
        transformOrigin: across ? 'left center' : 'center top',
      }}
    >
      <div className={face} style={{ background: PAPER }}>
        {front}
        <motion.span className="absolute inset-0 bg-[#3A2508]" style={{ opacity: shade }} />
      </div>
      <div className={face} style={{ background: PAPER, transform: across ? 'rotateY(180deg)' : 'rotateX(180deg)' }}>
        {back}
        <motion.span className="absolute inset-0 bg-[#3A2508]" style={{ opacity: shade }} />
      </div>
    </motion.div>
  )
}

export function Flipbook({ pages, fold, title }: { pages: PrintPage[]; fold: Fold; title: string }) {
  const book = useMemo(() => buildBook(pages, fold), [pages, fold])
  const across = fold === 'side'
  const reduceMotion = useReducedMotion()

  const stage = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [at, setAt] = useState<Step>({ view: 0, focus: 'both' })
  const [turn, setTurn] = useState<Turn | null>(null)
  const [full, setFull] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [images, setImages] = useState<Record<string, Status>>({})
  const onStatus = useCallback((url: string, s: Status) => setImages((all) => (all[url] === s ? all : { ...all, [url]: s })), [])
  const angle = useMotionValue(0)
  const running = useRef<ReturnType<typeof animate> | null>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; turn: Turn | null; goal: Step | null } | null>(null)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => () => running.current?.stop(), [])

  // Layar penuh menutupi halaman, jadi halaman di belakangnya tidak ikut bergeser
  useEffect(() => {
    if (!full) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before }
  }, [full])

  const oneSide = across && box.w > 0 && box.w < TWO_SIDES_FROM
  const steps = useMemo<Step[]>(() => book.views.flatMap((v, view): Step[] =>
    oneSide
      ? (['first', 'second'] as const).filter((f) => v[f]).map((focus) => ({ view, focus }))
      : [{ view, focus: v.first && v.second ? 'both' : v.first ? 'first' : 'second' }]
  ), [book, oneSide])

  // Ukuran layar bisa berubah di tengah jalan (HP diputar): tetap di bukaan yang sama
  const exact = steps.findIndex((s) => s.view === at.view && s.focus === at.focus)
  const index = Math.max(0, exact >= 0 ? exact : steps.findIndex((s) => s.view === at.view))
  const step = steps[index]

  /** Tanpa bukaan dua sisi, satu lembar boleh memakai seluruh ruang */
  const paired = book.views.some((v) => v.first && v.second)
  const size = useMemo(() => {
    if (!box.w || !box.h) return { w: 0, h: 0 }
    const wide = across && !oneSide && paired ? 2 : 1
    const tall = !across && paired ? 2 : 1
    const w = Math.min((box.w - 16) / wide, ((box.h - 16) / tall) * book.ratio) * (zoomed ? 2.2 : 1)
    return { w, h: w / book.ratio }
  }, [box, across, oneSide, paired, book.ratio, zoomed])
  const whole = { w: across ? size.w * 2 : size.w, h: across ? size.h : size.h * 2 }

  // Sampul berada di satu sisi saja, jadi buku digeser supaya sisi itu yang di tengah
  const shift = !step || step.focus === 'both' || zoomed ? 0 : step.focus === 'first' ? 0.25 : -0.25

  // Saat diperbesar, mulai dari tengah sisi yang sedang dilihat
  useEffect(() => {
    const el = stage.current
    if (!el || !zoomed || !step) return
    const middle = step.focus === 'both' ? 0.5 : step.focus === 'first' ? 0.25 : 0.75
    el.scrollLeft = (across ? middle : 0.5) * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = (across ? 0.5 : middle) * el.scrollHeight - el.clientHeight / 2
  }, [zoomed, step, across, whole.w, whole.h])

  const settle = useCallback((t: Turn, goal: Step, done: boolean) => {
    const forward = t.to > t.from
    const target = done === forward ? 180 : 0
    const finish = () => { running.current = null; if (done) setAt(goal); setTurn(null) }
    if (reduceMotion) return finish()
    const left = Math.abs(target - angle.get()) / 180
    running.current = animate(angle, target, { duration: 0.25 + 0.5 * left, ease: [0.45, 0.05, 0.25, 1], onComplete: finish })
  }, [angle, reduceMotion])

  const go = useCallback((delta: 1 | -1) => {
    if (turn) return
    const goal = steps[index + delta]
    if (!goal || !step) return
    if (goal.view === step.view) return setAt(goal)
    const t = { from: step.view, to: goal.view }
    angle.set(t.to > t.from ? 0 : 180)
    setTurn(t)
    settle(t, goal, true)
  }, [turn, steps, index, step, angle, settle])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && full) { e.stopPropagation(); setFull(false) }
    const next = e.key === 'ArrowRight' || (!across && e.key === 'ArrowDown')
    const back = e.key === 'ArrowLeft' || (!across && e.key === 'ArrowUp')
    if (zoomed || (!next && !back)) return
    e.preventDefault()
    go(next ? 1 : -1)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || turn || !stage.current) return
    drag.current = { x: e.clientX, y: e.clientY, left: stage.current.scrollLeft, top: stage.current.scrollTop, turn: null, goal: null }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || !step || !stage.current) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (zoomed) {
      // Layar sentuh sudah bisa menggeser sendiri; tetikus dibantu
      if (e.pointerType === 'mouse') { stage.current.scrollLeft = d.left - dx; stage.current.scrollTop = d.top - dy }
      return
    }
    const moved = across ? dx : dy
    if (!d.goal) {
      if (Math.abs(moved) < 8 || (across && Math.abs(dy) > Math.abs(dx))) return
      const goal = steps[index + (moved < 0 ? 1 : -1)]
      if (!goal) return
      d.goal = goal
      stage.current.setPointerCapture(e.pointerId)
      if (goal.view !== step.view && !reduceMotion) {
        d.turn = { from: step.view, to: goal.view }
        angle.set(goal.view > step.view ? 0 : 180)
        setTurn(d.turn)
      }
    }
    if (d.turn) {
      const reach = (across ? size.w : size.h) * 1.5
      const forward = d.turn.to > d.turn.from
      const progress = Math.min(1, Math.max(0, (forward ? -moved : moved) / reach))
      angle.set(forward ? progress * 180 : 180 - progress * 180)
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.goal) {
      // Ketukan: separuh depan layar kembali, separuh lainnya lanjut
      if (zoomed || e.type === 'pointercancel' || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || !stage.current) return
      const r = stage.current.getBoundingClientRect()
      return go((across ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height) < 0.5 && index > 0 ? -1 : 1)
    }
    if (!d.turn) return setAt(d.goal)
    const progress = d.turn.to > d.turn.from ? angle.get() / 180 : 1 - angle.get() / 180
    settle(d.turn, d.goal, e.type !== 'pointercancel' && progress > 0.2)
  }

  if (book.views.length === 0) return null

  const name = (view: number, which: 'first' | 'second') => {
    if (!book.folded) return `Lembar ${view * 2 + (which === 'second' ? 1 : 0)}`
    if (view === 0 && which === 'second' && !book.views[0].first) return 'Sampul depan'
    if (view === book.views.length - 1 && view > 0 && which === 'first' && !book.views[view].second) return 'Sampul belakang'
    return across ? (which === 'first' ? 'Sisi kiri' : 'Sisi kanan') : which === 'first' ? 'Sisi atas' : 'Sisi bawah'
  }
  const caption = !step ? '' : step.focus === 'both' ? (book.folded ? 'Terbuka penuh' : `${name(step.view, 'first')} dan ${step.view * 2 + 1}`) : name(step.view, step.focus)

  const content = (view: number, which: 'first' | 'second') => {
    const side = book.views[view]?.[which]
    return (
      <>
        {side && <SideImage side={side} fold={fold} label={`${title}, ${name(view, which).toLowerCase()}`} status={images[side.url]} onStatus={onStatus} />}
        <span className="absolute inset-0" style={{ background: book.folded ? crease(which, fold) : undefined }} />
      </>
    )
  }
  const flat = (view: number, which: 'first' | 'second') => {
    // Sisi luar sampul memang kosong; sisi kosong di tengah buku adalah kertas polos
    const edge = (view === 0 && which === 'first') || (view === book.views.length - 1 && which === 'second')
    if (!book.views[view]?.[which] && edge) return null
    return (
      <div
        key={`${view}-${which}`}
        className="absolute overflow-hidden shadow-[0_18px_40px_-18px_rgba(58,37,8,0.55)]"
        style={{ background: PAPER, width: size.w, height: size.h, left: across && which === 'second' ? size.w : 0, top: !across && which === 'second' ? size.h : 0 }}
      >
        {content(view, which)}
      </div>
    )
  }

  const lo = turn ? Math.min(turn.from, turn.to) : step.view
  const hi = turn ? Math.max(turn.from, turn.to) : step.view
  const upcoming = [...new Set([step.view - 1, step.view + 1].flatMap((v) => [book.views[v]?.first?.url, book.views[v]?.second?.url]).filter((u): u is string => !!u))]
  const Back = across ? ChevronLeft : ChevronUp
  const Next = across ? ChevronRight : ChevronDown
  const button = 'inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-[#3A2508] transition-colors hover:bg-[#3A2508]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8860B] disabled:opacity-35 disabled:hover:bg-transparent'

  return (
    <div
      role="group"
      aria-roledescription="flipbook"
      aria-label={`Flipbook ${title}`}
      onKeyDown={onKeyDown}
      className={full ? 'fixed inset-0 z-[100] flex flex-col bg-[#EFE3C4]' : 'flex flex-col overflow-hidden rounded-3xl bg-[#EFE3C4]'}
    >
      <div
        ref={stage}
        tabIndex={0}
        aria-label={`${title}. Pakai tombol panah untuk membalik halaman.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative w-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B8860B] ${full ? 'min-h-0 flex-1' : 'h-[min(66svh,490px)] sm:h-[clamp(380px,calc(100svh-320px),680px)]'} ${zoomed ? 'cursor-grab overflow-auto active:cursor-grabbing' : `cursor-pointer overflow-hidden ${across ? 'touch-pan-y' : 'touch-pan-x'}`}`}
      >
        {size.w > 0 && (
          <div className="grid" style={{ minWidth: '100%', minHeight: '100%', width: zoomed ? whole.w + 32 : undefined, height: zoomed ? whole.h + 32 : '100%', placeItems: 'center', perspective: 2400 }}>
            <div
              className="relative [transform-style:preserve-3d]"
              style={{
                width: whole.w, height: whole.h, justifySelf: 'center',
                marginInline: zoomed ? undefined : -whole.w,
                transform: across ? `translateX(${shift * whole.w}px)` : `translateY(${shift * whole.h}px)`,
                transition: reduceMotion ? undefined : 'transform 0.55s cubic-bezier(0.45, 0.05, 0.25, 1)',
              }}
            >
              {flat(lo, 'first')}
              {flat(hi, 'second')}
              {turn && <Leaf angle={angle} fold={fold} size={size} zIndex={5} front={content(lo, 'second')} back={content(hi, 'first')} />}
            </div>
          </div>
        )}
        {/* Bukaan berikutnya dimuat lebih dulu supaya tidak putih saat dibalik */}
        <span hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {upcoming.map((url) => <img key={url} src={url} alt="" />)}
        </span>
      </div>

      <div className="flex flex-col items-center justify-between border-t border-[#3A2508]/10 bg-[#FFF7DB] px-2 py-1.5 sm:flex-row sm:px-4">
        <div className="flex w-full items-center justify-between sm:w-auto">
          <button type="button" className={button} onClick={() => go(-1)} disabled={index === 0 || !!turn || zoomed}>
            <Back className="h-5 w-5" aria-hidden /> Balik
          </button>
          <p aria-live="polite" className="px-2 text-center text-sm text-[#4A3A22]">
            {caption} <span className="whitespace-nowrap tabular-nums text-[#6B5A40]">({index + 1} dari {steps.length})</span>
          </p>
          <button type="button" className={button} onClick={() => go(1)} disabled={index >= steps.length - 1 || !!turn || zoomed}>
            Lanjut <Next className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="flex items-center">
          <button type="button" className={button} aria-pressed={zoomed} onClick={() => setZoomed((z) => !z)} disabled={!!turn}>
            {zoomed ? <ZoomOut className="h-5 w-5" aria-hidden /> : <ZoomIn className="h-5 w-5" aria-hidden />}
            {zoomed ? 'Perkecil' : 'Perbesar'}
          </button>
          <button type="button" className={button} aria-pressed={full} onClick={() => setFull((f) => !f)}>
            {full ? <Minimize2 className="h-5 w-5" aria-hidden /> : <Maximize2 className="h-5 w-5" aria-hidden />}
            {full ? 'Tutup layar penuh' : 'Layar penuh'}
          </button>
        </div>
      </div>
    </div>
  )
}
