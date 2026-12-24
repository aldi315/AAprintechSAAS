'use client'
import { useRouter } from 'next/navigation'

export function WeddingFilter({ weddings, value }: { weddings: { id: string; label: string }[]; value: string }) {
  const router = useRouter()
  return (
    <select
      aria-label="Pilih undangan"
      value={value}
      onChange={(e) => router.push(e.target.value ? `/dashboard/guests?weddingId=${e.target.value}` : '/dashboard/guests')}
      className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground sm:w-auto sm:max-w-sm"
    >
      <option value="">Semua undangan</option>
      {weddings.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
    </select>
  )
}
