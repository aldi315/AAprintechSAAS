'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function formatRemaining(ms: number) {
  const totalMin = Math.max(0, Math.floor(ms / 60000))
  const hours = Math.floor(totalMin / 60)
  const minutes = totalMin % 60
  if (hours === 0) return `${minutes} menit`
  return `${hours} jam ${minutes} menit`
}

export function TrialBanner({ endsAt }: { endsAt: string }) {
  const router = useRouter()
  const end = new Date(endsAt).getTime()
  const [now, setNow] = useState(() => Date.now())
  const remaining = end - now

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])

  // Saat trial habis, muat ulang supaya guard server mengalihkan ke /billing
  useEffect(() => {
    if (remaining <= 0) router.refresh()
  }, [remaining, router])

  return (
    <div className="flex flex-col gap-2 border-b border-amber-300/60 bg-amber-50 px-4 py-2.5 pl-16 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between lg:px-8 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
      <p>
        Trial berakhir dalam <strong className="font-semibold tabular-nums">{formatRemaining(remaining)}</strong>. Setelah itu dashboard terkunci sampai Anda berlangganan.
      </p>
      <Link href="/billing" className="shrink-0 font-semibold underline underline-offset-4">
        Lihat paket
      </Link>
    </div>
  )
}
