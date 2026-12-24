import Link from 'next/link'
import { MessageCircle, Sparkles } from 'lucide-react'
import type { StoryFilter } from '@/lib/story-filters'
import { FrameCanvas } from './FrameCanvas'
import { SampleScene } from './SampleScene'

export function FilterCard({ filter, orderHref }: { filter: StoryFilter; orderHref?: string }) {
  const href = `/filter-selfie/${filter.slug}`
  return (
    <article className="flex h-full flex-col">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="group block">
        <span className="relative block aspect-[9/16] overflow-hidden rounded-[1.25rem] bg-[#EFE3C4] shadow-[0_24px_40px_-28px_rgba(58,37,8,0.7)] transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none">
          <SampleScene />
          <FrameCanvas slug={filter.slug} />
        </span>
      </Link>
      <h3 className="mt-4 font-semibold text-[#3A2508]">{filter.name}</h3>
      <p className="text-sm text-[#6B5A40]">{filter.style}</p>
      <div className="mt-auto flex flex-col gap-2 pt-3 xl:flex-row">
        <Link href={href} aria-label={`Coba filter ${filter.name}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#3A2508] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#573A12]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />Coba filter
        </Link>
        {orderHref && (
          <a href={orderHref} target="_blank" rel="noopener noreferrer" aria-label={`Order filter ${filter.name} lewat WhatsApp`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#3A2508]/30 px-4 text-sm font-semibold text-[#3A2508] transition-colors hover:bg-[#FFF3CF]">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />Order
          </a>
        )}
      </div>
    </article>
  )
}
