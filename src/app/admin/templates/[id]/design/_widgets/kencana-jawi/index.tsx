'use client'
/**
 * Kencana Jawi widgets — editor canvas merender komponen publik yang sama
 * dengan data contoh, sehingga preview di editor identik dengan undangan.
 */
import React from 'react'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { kencanaJawiSectionProps, KENCANA_JAWI_SAMPLE_DATA } from '@/presentation/invitation/schemas/default-templates/kencana-jawi'
import { CoverPanel, CoverScreen } from '@/presentation/invitation/templates/kencana-jawi/CoverScreen'
import { HeroSection } from '@/presentation/invitation/templates/kencana-jawi/HeroSection'
import { QuoteSection } from '@/presentation/invitation/templates/kencana-jawi/QuoteSection'
import { CoupleSection } from '@/presentation/invitation/templates/kencana-jawi/CoupleSection'
import { EventSection } from '@/presentation/invitation/templates/kencana-jawi/EventSection'
import { StorySection } from '@/presentation/invitation/templates/kencana-jawi/StorySection'
import { GallerySection } from '@/presentation/invitation/templates/kencana-jawi/GallerySection'
import { RSVPSection } from '@/presentation/invitation/templates/kencana-jawi/RSVPSection'
import { GiftSection } from '@/presentation/invitation/templates/kencana-jawi/GiftSection'
import { ClosingSection } from '@/presentation/invitation/templates/kencana-jawi/ClosingSection'

function makeWidget(Section: React.ComponentType<SectionComponentProps>) {
  return function KencanaJawiWidget({ props }: { props: Record<string, unknown> }) {
    return <Section data={KENCANA_JAWI_SAMPLE_DATA} props={props} />
  }
}

export function CoverKencanaWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <CoverScreen data={KENCANA_JAWI_SAMPLE_DATA} props={props} />
  return <CoverPanel props={props} groomName="Raka" brideName="Sekar" className="w-full min-h-[640px]" />
}

export const HeroKencanaWidget = makeWidget(HeroSection)
export const QuoteKencanaWidget = makeWidget(QuoteSection)
export const CoupleKencanaWidget = makeWidget(CoupleSection)
export const EventKencanaWidget = makeWidget(EventSection)
export const StoryKencanaWidget = makeWidget(StorySection)
export const GalleryKencanaWidget = makeWidget(GallerySection)
export const RsvpKencanaWidget = makeWidget(RSVPSection)
export const GiftKencanaWidget = makeWidget(GiftSection)
export const ClosingKencanaWidget = makeWidget(ClosingSection)

export const defaultCoverKencanaProps = kencanaJawiSectionProps.cover
export const defaultHeroKencanaProps = kencanaJawiSectionProps.hero
export const defaultQuoteKencanaProps = kencanaJawiSectionProps.quote
export const defaultCoupleKencanaProps = kencanaJawiSectionProps.couple
export const defaultEventKencanaProps = kencanaJawiSectionProps.event
export const defaultStoryKencanaProps = kencanaJawiSectionProps.story
export const defaultGalleryKencanaProps = kencanaJawiSectionProps.gallery
export const defaultRsvpKencanaProps = kencanaJawiSectionProps.rsvp
export const defaultGiftKencanaProps = kencanaJawiSectionProps.gift
export const defaultClosingKencanaProps = kencanaJawiSectionProps.closing
