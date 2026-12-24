import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Session } from 'next-auth'
import { publicWeddingRepository } from '@/infrastructure/repositories/public-wedding.repository'
import { InvitationRenderMapper } from '@/application/mappers/invitation-render.mapper'
import { LiveInvitation } from './LiveInvitation'
import { InvitationRenderer } from '@/presentation/invitation/renderer/InvitationRenderer'
import { getSession } from '@/lib/session'
import { activeLabel, activeUntil, isExpired } from '@/lib/active-period'
import { ownPhoto, sharePhotoUrl } from '@/lib/share-image'
import { siteUrl } from '@/lib/site-url'
import { invitationPath } from '@/lib/wedding-meta'
import { getPublicWishes } from '@/application/queries/wishes.queries'
import { guestForQr } from '@/application/queries/check-in.queries'
import { GuestQr } from '@/presentation/components/GuestQr'
import { invitationFrameText } from '@/lib/invitation-frame'
import { findFilter } from '@/lib/story-filters'
import { Camera, QrCode } from 'lucide-react'
import { EdgeTray } from './EdgeTray'
import { hasFeature } from '@/lib/features.shared'
import { SelfieButton } from './SelfieButton'

const trayButton = 'inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-semibold hover:bg-white/10'

/** Draft hanya untuk admin, reseller pengelolanya, dan pelanggan pemiliknya. */
function canSeeDraft(user: Session['user'] | undefined, wedding: { resellerId: string; customerId: string | null }): boolean {
  if (!user) return false
  if (user.role === 'SUPER_ADMIN') return true
  if (user.role === 'RESELLER') return user.resellerId === wedding.resellerId
  return user.role === 'MEMBER' && user.id === wedding.customerId
}

/** Undangan yang tidak bisa dibuka tamu: belum terbit, atau masa aktifnya sudah berakhir */
function ClosedNotice({ title, text, ownerHint, signedIn }: { title: string; text: string; ownerHint: string; signedIn: boolean }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-center font-sans">
      <div className="max-w-md space-y-4">
        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
        <p className="text-slate-600 leading-relaxed">{text}</p>
        <div className="pt-6 border-t border-slate-200 mt-6">
          <p className="text-sm text-slate-500 mb-4">{signedIn ? 'Akun yang sedang Anda pakai bukan pemilik undangan ini.' : ownerHint}</p>
          <a href={signedIn ? '/dashboard' : '/login'} className="inline-block px-6 py-2 bg-slate-800 text-white text-sm font-medium rounded-full hover:bg-slate-700 transition-colors">
            {signedIn ? 'Ke dashboard' : 'Log In'}
          </a>
        </div>
      </div>
    </div>
  )
}

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ to?: string; code?: string; editor?: string }>
}

// ─── Dynamic Metadata (SEO + OG) ──────────────────────────────────────────────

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

  if (isExpired(wedding)) return { title: 'Masa aktif undangan sudah berakhir', robots: { index: false } }

  const dto = InvitationRenderMapper.toDTO(wedding)
  const title = dto.seoMeta.title ?? `Undangan ${dto.groomName}${dto.brideName ? ` & ${dto.brideName}` : ''}`
  const description = dto.seoMeta.description ?? `Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di acara ${dto.groomName}${dto.brideName ? ` & ${dto.brideName}` : ''}.`
  const photo = ownPhoto(dto.template.themeConfig, wedding.template.themeConfig, [dto.seoMeta.ogImage, dto.coverImage, ...dto.gallery.map((g) => g.url)])
  const ogImage = photo ? sharePhotoUrl(photo) : `${siteUrl()}${invitationPath(slug)}/og`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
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
        <ClosedNotice
          title="Undangan Belum Dipublikasikan"
          text="Pemilik undangan ini belum mempublikasikan undangan ini ke publik."
          ownerHint="Jika Anda pemilik undangan ini, log in untuk mempublikasikan."
          signedIn={Boolean(session?.user)}
        />
      )
    }
  }

  // Tamu tidak bisa membuka undangan yang masa aktifnya habis; pemilik & pengelolanya masih bisa melihat isinya
  const expired = wedding.status === 'PUBLISHED' && isExpired(wedding)
  if (expired) {
    const session = await getSession()
    if (!canSeeDraft(session?.user, wedding)) {
      return (
        <ClosedNotice
          title="Masa Aktif Undangan Sudah Berakhir"
          text="Undangan ini sudah tidak bisa dibuka. Terima kasih atas doa dan perhatian Anda."
          ownerHint="Jika Anda pemilik undangan ini, log in lalu hubungi admin untuk memperpanjangnya."
          signedIn={Boolean(session?.user)}
        />
      )
    }
  }

  // Dibuka dari editor desain oleh pengelolanya: isi mengikuti editor, dan tidak dihitung sebagai kunjungan
  const editing = Boolean(editor) && canSeeDraft((await getSession())?.user, wedding)

  // Increment view count (fire and forget) only if it's published
  if (wedding.status === 'PUBLISHED' && !editing && !expired) {
    publicWeddingRepository.incrementViewCount(wedding.id)
  }

  // Map DB entity → Renderer DTO
  const dto = InvitationRenderMapper.toDTO(wedding)
  const [wishes, qrGuest] = await Promise.all([
    getPublicWishes(wedding.id),
    wedding.status === 'PUBLISHED' && !editing && !expired ? guestForQr(wedding.id, guestCode) : null,
  ])
  dto.wishes = wishes
  const filter = expired || !hasFeature(wedding.features, 'selfie') ? undefined : findFilter(wedding.selfieFilter ?? '')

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
          {expired && (
            <p className="fixed inset-x-0 top-0 z-[10001] bg-amber-100 px-4 py-2 text-center font-sans text-sm font-medium text-amber-950 shadow print:hidden">
              {activeLabel(activeUntil(wedding)!)}. Tamu tidak bisa membuka undangan ini lagi.
            </p>
          )}
          <InvitationRenderer
            data={dto}
            guestName={guestName}
            guestCode={guestCode}
          />
          {/* Di bawah sampul (z-9999), jadi baru terlihat setelah undangan dibuka */}
          {(qrGuest || filter) && (
            <EdgeTray label={[qrGuest && 'QR', filter && 'Selfie'].filter(Boolean).join(' & ')}>
              {qrGuest && <GuestQr name={qrGuest.name} code={qrGuest.code} className={trayButton}><QrCode className="size-5" /> QR Saya</GuestQr>}
              {filter && <SelfieButton design={filter.slug} text={invitationFrameText(wedding)} className={trayButton}><Camera className="size-5" /> Filter Selfie</SelfieButton>}
            </EdgeTray>
          )}
        </>
      )}
    </main>
  )
}
