'use client'
/**
 * Premium widgets (Premium 01–19) — editor canvas merender komponen publik yang
 * sama dengan data contoh. Gaya tiap widget mengikuti props.preset.
 */
import React from 'react'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { premiumSectionProps } from '@/presentation/invitation/schemas/default-templates/premium'
import { sampleDataFor } from '@/presentation/invitation/schemas/default-templates/sample-data'
import { CoverPanel, CoverScreen } from '@/presentation/invitation/templates/premium/CoverScreen'
import { CoupleSection } from '@/presentation/invitation/templates/premium/CoupleSection'
import { StorySection } from '@/presentation/invitation/templates/premium/StorySection'
import { GallerySection } from '@/presentation/invitation/templates/premium/GallerySection'
import { QuoteSection } from '@/presentation/invitation/templates/premium/QuoteSection'
import { EventSection } from '@/presentation/invitation/templates/premium/EventSection'
import { RSVPSection } from '@/presentation/invitation/templates/premium/RSVPSection'
import { GiftSection } from '@/presentation/invitation/templates/premium/GiftSection'
import { ClosingSection } from '@/presentation/invitation/templates/premium/ClosingSection'
import { BottomNav, BottomNavBar } from '@/presentation/invitation/templates/premium/BottomNav'
import { resolveStyle, formatDate, mainEvent, nickname, navColorOf } from '@/presentation/invitation/templates/premium/shared'

function makeWidget(Section: React.ComponentType<SectionComponentProps>) {
  return function PremiumWidget({ props }: { props: Record<string, unknown> }) {
    return <Section data={sampleDataFor(props.preset)} props={props} />
  }
}

export function CoverPremiumWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <CoverScreen data={sampleDataFor(props.preset)} props={props} />
  const d = sampleDataFor(props.preset)
  return (
    <CoverPanel
      props={props}
      groomName={d.brideName ? nickname(d.groomName) : d.groomName}
      brideName={nickname(d.brideName)}
      dateText={(props.dateText as string) || formatDate(mainEvent(d).startTime, d.timezone)}
      imageUrl={(props.imageUrl as string) || d.coverImage || ''}
      secondImageUrl={(props.secondImageUrl as string) || d.gallery[1]?.url}
      className="w-full min-h-[680px]"
    />
  )
}

/** Di canvas editor navigasi ditampilkan statis (tidak fixed) agar tidak menutupi widget lain */
export function NavPremiumWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <BottomNav data={sampleDataFor(props.preset)} props={props} />
  const s = resolveStyle(props)
  const { c, font } = s
  return (
    <div className="py-2" style={{ backgroundColor: c.dark }}>
      <BottomNavBar themeColor={navColorOf(s)} fontFamily={font.body} active="home" onNav={() => {}} fixed={false} coupleLabel={(props.coupleLabel as string) || undefined} />
    </div>
  )
}

export const CouplePremiumWidget = makeWidget(CoupleSection)
export const StoryPremiumWidget = makeWidget(StorySection)
export const GalleryPremiumWidget = makeWidget(GallerySection)
export const QuotePremiumWidget = makeWidget(QuoteSection)
export const EventPremiumWidget = makeWidget(EventSection)
export const RsvpPremiumWidget = makeWidget(RSVPSection)
export const GiftPremiumWidget = makeWidget(GiftSection)
export const ClosingPremiumWidget = makeWidget(ClosingSection)

const d = premiumSectionProps()
export const defaultCoverPremiumProps = d.cover
export const defaultCouplePremiumProps = d.couple
export const defaultStoryPremiumProps = d.story
export const defaultGalleryPremiumProps = d.gallery
export const defaultQuotePremiumProps = d.quote
export const defaultEventPremiumProps = d.event
export const defaultRsvpPremiumProps = d.rsvp
export const defaultGiftPremiumProps = d.gift
export const defaultClosingPremiumProps = d.closing
export const defaultNavPremiumProps = d.nav
