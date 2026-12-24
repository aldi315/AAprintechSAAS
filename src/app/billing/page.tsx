import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { getTenantSubscription } from '@/lib/subscription'
import { Logo } from '@/presentation/components/landing/Logo'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { ContactAdmin } from '@/presentation/components/ContactAdmin'
import { getContacts } from '@/lib/contacts'
import { contactLink } from '@/lib/contacts.shared'
import { LogoutButton } from './LogoutButton'

export const metadata = {
  title: 'Status Akun | AA Printech',
}

export default async function BillingPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login?expired=1')
  if (session.user.role === 'SUPER_ADMIN') redirect('/admin')
  if (!session.user.resellerId) redirect('/login')

  const subscription = await getTenantSubscription(session.user.resellerId)
  if (!subscription) redirect('/login')

  const [contact] = await getContacts()
  const active = subscription.state === 'ACTIVE'
  const heading = active ? 'Akun reseller Anda aktif' : 'Akun reseller Anda nonaktif'
  const body = active
    ? 'Semua fitur dashboard bisa Anda gunakan.'
    : 'Dashboard dan Homepage Katalog Anda terkunci untuk sementara. Undangan yang sudah terbit tetap bisa dibuka tamu. Hubungi admin AA Printech untuk mengaktifkan kembali akun Anda.'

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

        {active ? (
          <Link
            href="/dashboard"
            className="mt-6 inline-block font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4"
          >
            Kembali ke dashboard
          </Link>
        ) : (
          contact && (
            <a
              href={contactLink(contact)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-6 py-3 font-semibold text-[#24170A]"
            >
              Hubungi admin lewat WhatsApp
            </a>
          )
        )}
      </main>
      <ContactAdmin />
    </div>
  )
}
