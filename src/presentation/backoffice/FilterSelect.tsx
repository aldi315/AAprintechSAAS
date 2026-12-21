'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface FilterOption {
  value: string
  label: string
}

/** Dropdown kecil untuk filter/sort di halaman daftar admin. */
export function FilterSelect({
  value,
  onChange,
  options,
  className,
  label,
}: {
  value: string
  onChange: (value: string) => void
  options: FilterOption[]
  className?: string
  /** Label aksesibilitas (tidak ditampilkan) */
  label?: string
}) {
  return (
    <Select
      value={value}
      items={options}
      onValueChange={(v) => onChange((v as string | null) ?? options[0]?.value ?? '')}
    >
      <SelectTrigger className={cn('w-full sm:w-44', className)} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Urutkan teks secara alami: "Premium 2" sebelum "Premium 10". */
export const naturalCompare = (a: string, b: string) =>
  a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' })
