import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Session } from 'next-auth'
import { publicWeddingRepository } from '@/infrastructure/repositories/public-wedding.repository'
import { InvitationRenderMapper } from '@/application/mappers/invitation-render.mapper'
import { LiveInvitation } from './LiveInvitation'
import { InvitationRenderer } from '@/presentation/invitation/renderer/InvitationRenderer'
import { getSession } from '@/lib/session'
import { getPublicWishes } from '@/application/queries/wishes.queries'

/** Draft hanya untuk admin, reseller pengelolanya, dan pelanggan pemiliknya. */
function canSeeDraft(user: Session['user'] | undefined, wedding: { resellerId: string; customerId: string | null }): boolean {
  if (!user) return false
  if (user.role === 'SUPER_ADMIN') return true
  if (user.role === 'RESELLER') return user.resellerId === wedding.resellerId
  return user.role === 'MEMBER' && user.id === wedding.customerId
}

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ to?: string; code?: string; editor?: string }>
}

// ─── Dynamic Metadata (SEO + OG) ──────────────────────────────────────────────

/** Foto sampul dari editor, dipakai sebagai gambar saat link dibagikan (mis. di WhatsApp) */
function coverPhoto(config: Record<string, unknown>): string | null {
  const sections = (config.sections ?? []) as { type: string; props?: Record<string, unknown> }[]
  const props = sections.find((s) => s.type.split('_')[0] === 'cover')?.props
  const url = props?.imageUrl || props?.bgImage
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const wedding = await publicWeddingRepository.findBySlug(slug)

  if (!wedding || wedding.status === 'ARCHIVED') {
    return { title: 'Undangan tidak ditemukan', robots: { index: false } }
  }
  // Draft belum terbit: jangan bocorkan nama di judul/pratinjau link, dan jangan diindeks
  if (wedding.status === 'DRAFT') {
    return { title: 'Undangan belum dipublikasikan', robots: { index: false } }
  }

  const dto = InvitationRenderMapper.toDTO(wedding)
  const title = dto.seoMeta.title ?? `Undangan ${dto.groomName}${dto.brideName ? ` & ${dto.brideName}` : ''}`
  const description = dto.seoMeta.description ?? `Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di acara ${dto.groomName}${dto.brideName ? ` & ${dto.brideName}` : ''}.`
  const ogImage = dto.seoMeta.ogImage ?? dto.coverImage ?? coverPhoto(dto.template.themeConfig)

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  }
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default async function InvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { to: guestName, code: guestCode, editor } = await searchParams

  const wedding = await publicWeddingRepository.findBySlug(slug)
  if (!wedding || wedding.status === 'ARCHIVED') notFound()

  // Handle DRAFT status
  if (wedding.status === 'DRAFT') {
    const session = await getSession()
    
    // Selain pemilik & pengelolanya, tampilkan halaman khusus belum publish
    if (!canSeeDraft(session?.user, wedding)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-center font-sans">
          <div className="max-w-md space-y-4">
            <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Undangan Belum Dipublikasikan</h1>
            <p className="text-slate-600 leading-relaxed">
              Pemilik undangan ini belum mempublikasikan undangan ini ke publik. 
            </p>
            <div className="pt-6 border-t border-slate-200 mt-6">
              <p className="text-sm text-slate-500 mb-4">
                {session?.user
                  ? 'Akun yang sedang Anda pakai bukan pemilik undangan ini.'
                  : 'Jika Anda pemilik undangan ini, log in untuk mempublikasikan.'}
              </p>
              <a href={session?.user ? '/dashboard' : '/login'} className="inline-block px-6 py-2 bg-slate-800 text-white text-sm font-medium rounded-full hover:bg-slate-700 transition-colors">
                {session?.user ? 'Ke dashboard' : 'Log In'}
              </a>
            </div>
          </div>
        </div>
      )
    }
  }

  // Dibuka dari editor desain oleh pengelolanya: isi mengikuti editor, dan tidak dihitung sebagai kunjungan
  const editing = Boolean(editor) && canSeeDraft((await getSession())?.user, wedding)

  // Increment view count (fire and forget) only if it's published
  if (wedding.status === 'PUBLISHED' && !editing) {
    publicWeddingRepository.incrementViewCount(wedding.id)
  }

  // Map DB entity → Renderer DTO
  const dto = InvitationRenderMapper.toDTO(wedding)
  dto.wishes = await getPublicWishes(wedding.id)

  const draftLabel = wedding.status === 'DRAFT' && (
    // Di tengah layar & tembus pandang: jelas terlihat, isi undangan tetap terbaca dan bisa diklik
    <div className="fixed inset-0 z-[10001] flex items-center justify-center pointer-events-none">
      <span className="whitespace-nowrap opacity-50 rounded-2xl border-4 border-white/70 bg-amber-500/60 px-4 py-3 text-3xl font-extrabold tracking-widest text-white shadow-xl [text-shadow:0_2px_6px_rgb(0_0_0/0.45)] sm:px-10 sm:py-5 sm:text-6xl">
        PREVIEW DRAFT
      </span>
    </div>
  )

  return (
    <main>
      {editing ? <LiveInvitation data={dto} draftLabel={draftLabel} /> : (
        <>
          {draftLabel}
          <InvitationRenderer
            data={dto}
            guestName={guestName}
            guestCode={guestCode}
          />
        </>
      )}
    </main>
  )
}
