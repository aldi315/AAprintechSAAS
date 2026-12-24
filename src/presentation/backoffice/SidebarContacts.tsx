'use client'
import { useState } from 'react'
import { ChevronUp } from 'lucide-react'
import { useSidebar } from '@/components/ui/sidebar'
import { contactLink, type WhatsappContact } from '@/lib/contacts.shared'
import { formatWhatsapp } from '@/lib/phone'
import { cn } from '@/lib/utils'

const WhatsappIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
  </svg>
)

const buttonClass =
  'flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0F7A45] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#0B6638] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:px-0'
const labelClass = 'truncate group-data-[collapsible=icon]:hidden'

/** Di layar pendek daftar nomor bisa jatuh di bawah layar, jadi menu digeser saat daftarnya muncul */
const revealMenu = (list: HTMLUListElement | null) => list?.parentElement?.scrollIntoView({ block: 'end' })

/**
 * Tombol "Hubungi admin" di kaki sidebar. Satu nomor langsung membuka WhatsApp;
 * lebih dari satu, daftarnya muncul di atas tombol. Saat sidebar diciutkan tinggal ikonnya.
 */
export function SidebarContacts({ contacts }: { contacts: WhatsappContact[] }) {
  const { state, isMobile, setOpen: setSidebarOpen } = useSidebar()
  const [open, setOpen] = useState(false)
  if (!contacts.length) return null

  const collapsed = state === 'collapsed' && !isMobile
  const expanded = open && !collapsed
  const toggle = () => {
    // Daftar nomor tidak muat di sidebar yang diciutkan, jadi sidebarnya dilebarkan dulu
    if (collapsed) setSidebarOpen(true)
    setOpen(!expanded)
  }

  return (
    <div className="px-6 pb-5 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:pt-4">
      {contacts.length === 1 ? (
        <a href={contactLink(contacts[0])} target="_blank" rel="noopener noreferrer" title="Hubungi admin lewat WhatsApp" aria-label="Hubungi admin lewat WhatsApp" className={buttonClass}>
          <WhatsappIcon /> <span className={labelClass}>Hubungi admin</span>
        </a>
      ) : (
        <>
          {expanded && (
            <ul ref={revealMenu} id="kontak-admin" className="mb-2 divide-y divide-sidebar-border overflow-hidden rounded-lg bg-(--bo-side-card)">
              {contacts.map((c) => (
                <li key={c.number}>
                  <a href={contactLink(c)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent focus-visible:bg-sidebar-accent">
                    <span className="text-[#3FC47F]"><WhatsappIcon /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold">{c.name}</span>
                      <span className="block text-xs text-sidebar-foreground/75 tabular-nums">{formatWhatsapp(c.number)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={toggle} aria-expanded={expanded} aria-controls="kontak-admin" title="Hubungi admin lewat WhatsApp" aria-label="Hubungi admin lewat WhatsApp" className={buttonClass}>
            <WhatsappIcon /> <span className={labelClass}>Hubungi admin</span>
            <ChevronUp aria-hidden="true" className={cn('size-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden', expanded && 'rotate-180')} />
          </button>
        </>
      )}
    </div>
  )
}
