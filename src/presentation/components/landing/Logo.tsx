'use client'
import Link from 'next/link'
import { useBranding } from '@/presentation/components/BrandingProvider'

/** Logo situs — sumbernya bisa diganti Super Admin di /admin/settings */
export function Logo({ className = 'h-7 sm:h-8' }: { className?: string }) {
  const { logoUrl } = useBranding()
  return (
    <Link href="/" className="inline-flex shrink-0 items-center rounded">
      {/* <img> biasa: logo unggahan admin bisa punya rasio berapa pun */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUrl} alt="AA Printech" className={`w-auto ${className}`} />
    </Link>
  )
}
