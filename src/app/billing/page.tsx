import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { Check } from 'lucide-react'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { getTenantSubscription } from '@/lib/subscription'
import { Logo } from '@/presentation/components/landing/Logo'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { LogoutButton } from './LogoutButton'

export const metadata = {
  title: 'Langganan | AA Printech',
}

const PREMIUM_FEATURES = [
  'Akses dashboard dan editor undangan',
  'Tamu dan RSVP tanpa batas',
  'Subdomain dan domain sendiri',
  'Check-in tamu dengan QR',
]

const formatDate = (value: Date | string) =>
  new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value))

export default async function BillingPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login?expired=1')
  if (session.user.role === 'SUPER_ADMIN') redirect('/admin')
  if (!session.user.resellerId) redirect('/login')

  const subscription = await getTenantSubscription(session.user.resellerId)
  if (!subscription) redirect('/login')

  const salesWhatsapp = process.env.NEXT_PUBLIC_SALES_WHATSAPP
  const { state, trialEndsAt } = subscription

  const heading =
    state === 'TRIAL_ENDED' ? 'Masa trial Anda sudah berakhir'
    : state === 'TRIAL' ? 'Anda sedang dalam masa trial'
    : state === 'ACTIVE' ? 'Langganan Anda aktif'
    : 'Akun Anda belum aktif'

  const body =
    state === 'TRIAL_ENDED'
      ? `${trialEndsAt ? `Trial 1 hari berakhir pada ${formatDate(trialEndsAt)} WIB. ` : ''}Undangan yang sudah terbit tetap bisa dibuka tamu, tetapi dashboard terkunci sampai Anda berlangganan.`
      : state === 'TRIAL'
        ? `${trialEndsAt ? `Trial berakhir pada ${formatDate(trialEndsAt)} WIB. ` : ''}Setelah itu dashboard terkunci sampai Anda berlangganan.`
        : state === 'ACTIVE'
          ? 'Semua fitur dashboard bisa Anda gunakan.'
          : 'Hubungi admin AA Printech untuk mengaktifkan akun Anda.'

  return (
    <div className={`${bodyFont.variable} font-(family-name:--font-body) min-h-screen bg-[#FFFBEE] text-[#22180A]`}>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-6 sm:px-6">
        <Logo className="h-7" />
        <LogoutButton />
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-6 sm:pt-12">
        <h1 className="max-w-[20ch] text-3xl font-extrabold leading-[1.1] tracking-tight text-[#3A2508] sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-[#5A4A33]">{body}</p>

        {state !== 'TRIAL_ENDED' && (
          <Link
            href="/dashboard"
            className="mt-6 inline-block font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4"
          >
            Kembali ke dashboard
          </Link>
        )}

        {state !== 'ACTIVE' && (
          <section className="mt-10 overflow-hidden rounded-3xl bg-[#24170A] text-white">
            <div className="grid gap-8 p-8 sm:grid-cols-[1.2fr_1fr] sm:p-10">
              <div>
                <h2 className="text-lg font-semibold">Paket Premium</h2>
                <p className="mt-6 text-4xl font-extrabold tracking-tight">Rp 149rb</p>
                <ul className="mt-6 space-y-3">
                  {PREMIUM_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[#F6EBC8]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B21C]" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-end gap-4">
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] py-3.5 font-semibold text-[#24170A] opacity-50"
                >
                  Bayar sekarang
                </button>
                <p className="text-sm leading-relaxed text-[#F1E3BF]">
                  Pembayaran online belum tersedia. Untuk sementara, hubungi admin AA Printech agar akun Anda diaktifkan secara manual.
                </p>
                {salesWhatsapp && (
                  <a
                    href={`https://wa.me/${salesWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full rounded-full border border-[#E2B21C] py-3 text-center font-semibold text-[#E2B21C] transition-colors hover:bg-[#E2B21C] hover:text-[#24170A]"
                  >
                    Hubungi admin lewat WhatsApp
                  </a>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
