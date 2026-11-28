import Image from 'next/image'
import Link from 'next/link'

export function Logo({ className = 'h-7 sm:h-8' }: { className?: string }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center rounded">
      <Image
        src="/brand/aaprintech-logo.webp"
        alt="AA Printech"
        width={2000}
        height={262}
        priority
        unoptimized
        className={`w-auto ${className}`}
      />
    </Link>
  )
}
