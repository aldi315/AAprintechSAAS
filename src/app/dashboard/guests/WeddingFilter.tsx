'use client'
import { useRouter } from 'next/navigation'

export function WeddingFilter({ weddings, value, path = '/dashboard/guests', emptyLabel = 'Semua undangan' }: {
  weddings: { id: string; label: string }[]
  value: string
  path?: string
  emptyLabel?: string
}) {
  const router = useRouter()
  return (
    <select
      aria-label="Pilih undangan"
      value={value}
      onChange={(e) => router.push(e.target.value ? `${path}?weddingId=${e.target.value}` : path)}
      className="h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground sm:w-auto sm:max-w-sm"
    >
      <option value="">{emptyLabel}</option>
      {weddings.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
    </select>
  )
}
