import Link from 'next/link'
import { Logo } from '@/presentation/components/landing/Logo'
import { SparklePattern, Glow } from '@/presentation/components/landing/Patterns'
import { bodyFont } from '@/presentation/components/landing/fonts'

type Action = { href: string; label: string }

interface Props {
  /** Teks besar di atas judul, mis. "404" */
  code?: string
  title: string
  description: string
  primary: Action
  secondary?: Action
  /** Elemen tambahan di bawah tombol, mis. tombol keluar */
  extra?: React.ReactNode
}

/**
 * Layar status bertema brand (kuning-emas) untuk 404, akses ditolak, dan onboarding.
 */
export function StatusScreen({ code, title, description, primary, secondary, extra }: Props) {
  return (
    <div
      className={`${bodyFont.variable} font-(family-name:--font-body) relative flex min-h-screen flex-col overflow-hidden bg-[radial-gradient(ellipse_70%_60%_at_0%_100%,#FFD9B5_0%,transparent_60%),linear-gradient(170deg,#FFFBEF_0%,#FFF3CF_55%,#FFE7A8_100%)] text-[#22180A]`}
    >
      <SparklePattern id="sparkle-status" color="#D4A017" opacity={0.35} className="[mask-image:radial-gradient(ellipse_60%_60%_at_50%_45%,black,transparent)]" />
      <Glow color="rgba(255,206,84,0.55)" className="-right-32 -top-40 h-[560px] w-[560px]" />

      <header className="relative mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <Logo className="h-7" />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 pb-20 sm:px-6">
        <div className="max-w-xl text-center">
          {code && (
            <p className="bg-gradient-to-br from-[#6B4310] via-[#B8860B] to-[#E2B21C] bg-clip-text text-[7rem] font-extrabold leading-none tracking-[-0.06em] [-webkit-text-fill-color:transparent] sm:text-[10rem]">
              {code}
            </p>
          )}
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-[#3A2508] sm:text-4xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-[46ch] text-lg leading-relaxed text-[#5A4A33]">{description}</p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
            <Link
              href={primary.href}
              className="w-full rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-7 py-3.5 font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] transition hover:brightness-105 sm:w-auto"
            >
              {primary.label}
            </Link>
            {secondary && (
              <Link
                href={secondary.href}
                className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-[6px] hover:decoration-[#3A2508]"
              >
                {secondary.label}
              </Link>
            )}
          </div>
          {extra && <div className="mt-6">{extra}</div>}
        </div>
      </main>
    </div>
  )
}
