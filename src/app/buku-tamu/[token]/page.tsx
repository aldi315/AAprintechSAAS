import type { Metadata } from 'next'
import { getCheckInTotals, getCheckInWedding } from '@/application/queries/check-in.queries'
import { joinNames } from '@/lib/event-kinds'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { CheckInDesk } from './CheckInDesk'

// Alamatnya rahasia: jangan diindeks, dan jangan ikut terkirim sebagai referrer
export const metadata: Metadata = {
  title: 'Buku Tamu | AA Printech',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function CheckInPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const wedding = await getCheckInWedding(token)

  return (
    <main className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] font-(family-name:--font-body) text-[#22180A]`}>
      {wedding ? (
        <CheckInDesk
          token={token}
          title={joinNames(wedding.groomName, wedding.brideName)}
          timeZone={wedding.timezone}
          initialTotals={await getCheckInTotals(wedding.id)}
        />
      ) : (
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-[#3A2508]">Tautan ini tidak berlaku</h1>
          <p className="mt-3 text-[#5A4A33]">Tautannya mungkin sudah diganti, atau undangannya belum publish. Minta tautan terbaru kepada pemilik acara.</p>
        </div>
      )}
    </main>
  )
}
