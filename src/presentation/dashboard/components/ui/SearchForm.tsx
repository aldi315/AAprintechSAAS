import Link from 'next/link'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Kotak cari lewat alamat halaman (GET); `keep` = saringan lain yang tetap dipakai. */
export function SearchForm({ action, value, placeholder, keep = {} }: {
  action: string
  value: string
  placeholder: string
  keep?: Record<string, string | undefined>
}) {
  const kept = Object.entries(keep).filter((e): e is [string, string] => Boolean(e[1]))
  const resetQuery = new URLSearchParams(kept).toString()
  return (
    <form action={action} role="search" className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
      {kept.map(([name, v]) => <input key={name} type="hidden" name={name} value={v} />)}
      <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          key={value}
          type="search"
          name="search"
          defaultValue={value}
          maxLength={100}
          aria-label={placeholder}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <Button type="submit" className="h-9">Cari</Button>
      {value && <Button variant="ghost" className="h-9" asChild><Link href={`${action}${resetQuery ? `?${resetQuery}` : ''}`}>Hapus pencarian</Link></Button>}
    </form>
  )
}
