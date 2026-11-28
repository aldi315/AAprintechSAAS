import { Logo } from '@/presentation/components/landing/Logo'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { MegaMendungPattern, PALETTE_DARK } from '@/presentation/components/landing/Batik'

type Props = {
  title: string
  subtitle: string
  children: React.ReactNode
}

/**
 * Layout bersama halaman login & register: panel brand di kiri, form di kanan.
 */
export function AuthShell({ title, subtitle, children }: Props) {
  return (
    <div className={`${bodyFont.variable} font-(family-name:--font-body) flex min-h-screen bg-white text-[#22180A] selection:bg-[#E2B21C]/30`}>
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-[#24170A] p-12 lg:flex xl:p-14">
        <MegaMendungPattern id="mendung-auth" palette={PALETTE_DARK} opacity={0.3} />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(60% 50% at 30% 55%, rgba(36,23,10,0.9), transparent 75%)' }}
          aria-hidden="true"
        />
        <Logo className="relative h-8" />

        <div className="relative">
          <p className="max-w-[15ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white xl:text-5xl">
            Undangan, tamu, dan RSVP dalam satu dashboard.
          </p>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-[#F1E3BF]">
            Kirim tautan bernama ke setiap tamu dan pantau jawabannya tanpa spreadsheet.
          </p>
        </div>

        <p className="relative text-sm text-[#E0C27A]">© {new Date().getFullYear()} AA Printech</p>
      </aside>

      <main className="flex flex-1 flex-col bg-[#FFFBEE]">
        <div className="flex justify-center px-4 pt-10 lg:hidden">
          <Logo className="h-7" />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <div className="w-full max-w-sm">
            <h1 className="text-[1.75rem] font-bold tracking-tight text-[#3A2508]">{title}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6B5A40]">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}

export const authInputClass =
  'w-full rounded-xl border border-[#3A2508]/20 bg-white px-4 py-3 text-[15px] text-[#22180A] placeholder:text-[#9A8A6E] outline-none transition focus:border-[#A6720F] focus:ring-2 focus:ring-[#E2B21C]/30 aria-[invalid=true]:border-[#B4412B]'

export const authLabelClass = 'block text-sm font-medium text-[#3A2508]'

export const authButtonClass =
  'flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] py-3.5 font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] transition hover:brightness-105 disabled:opacity-60'
