'use client'
/**
 * Nikahflix widgets — editor canvas merender komponen publik yang sama
 * dengan data contoh, sehingga preview di editor identik dengan undangan.
 */
import React from 'react'
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { nikahflixSectionProps, NIKAHFLIX_SAMPLE_IMAGES } from '@/presentation/invitation/schemas/default-templates/nikahflix'
import { CoverPanel, CoverScreen } from '@/presentation/invitation/templates/nikahflix/CoverScreen'
import { HeroSection } from '@/presentation/invitation/templates/nikahflix/HeroSection'
import { CoupleSection } from '@/presentation/invitation/templates/nikahflix/CoupleSection'
import { EventSection } from '@/presentation/invitation/templates/nikahflix/EventSection'
import { GallerySection } from '@/presentation/invitation/templates/nikahflix/GallerySection'
import { StorySection } from '@/presentation/invitation/templates/nikahflix/StorySection'
import { RSVPSection } from '@/presentation/invitation/templates/nikahflix/RSVPSection'
import { GiftSection } from '@/presentation/invitation/templates/nikahflix/GiftSection'
import { ClosingSection } from '@/presentation/invitation/templates/nikahflix/ClosingSection'

const SAMPLE_DATE = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString()

export const NIKAHFLIX_SAMPLE_DATA: InvitationRenderDTO = {
  id: 'preview',
  slug: 'preview',
  brideName: 'Aulia Rahma',
  groomName: 'Aditya Lesmana',
  coverImage: NIKAHFLIX_SAMPLE_IMAGES.banner,
  musicUrl: null,
  gallery: [
    NIKAHFLIX_SAMPLE_IMAGES.featured,
    ...NIKAHFLIX_SAMPLE_IMAGES.story,
    NIKAHFLIX_SAMPLE_IMAGES.closing,
  ].map((url) => ({ url })),
  events: [
    { id: 'e1', name: 'Akad Nikah', startTime: SAMPLE_DATE, endTime: null, location: 'Jl. Jend. Sudirman No.1, Jakarta Selatan', mapsUrl: 'https://maps.google.com', dresscode: null, note: null },
    { id: 'e2', name: 'Resepsi', startTime: SAMPLE_DATE, endTime: null, location: 'Jl. Jend. Sudirman No.1, Jakarta Selatan', mapsUrl: 'https://maps.google.com', dresscode: null, note: null },
  ],
  timezone: 'Asia/Jakarta',
  template: { id: 'preview', name: 'Nikahflix', themeConfig: {} },
  seoMeta: { title: null, description: null, ogImage: null },
  reseller: { slug: 'preview', businessName: 'Preview' },
}

function makeWidget(Section: React.ComponentType<SectionComponentProps>) {
  return function NikahflixWidget({ props }: { props: Record<string, unknown> }) {
    return <Section data={NIKAHFLIX_SAMPLE_DATA} props={props} />
  }
}

export function CoverNikahflixWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <CoverScreen data={NIKAHFLIX_SAMPLE_DATA} props={props} />
  return <CoverPanel props={props} groomName="Adit" brideName="Aulia" className="w-full min-h-[600px]" />
}

export const HeroNikahflixWidget = makeWidget(HeroSection)
export const CoupleNikahflixWidget = makeWidget(CoupleSection)
export const EventNikahflixWidget = makeWidget(EventSection)
export const GalleryNikahflixWidget = makeWidget(GallerySection)
export const StoryNikahflixWidget = makeWidget(StorySection)
export const RsvpNikahflixWidget = makeWidget(RSVPSection)
export const GiftNikahflixWidget = makeWidget(GiftSection)
export const ClosingNikahflixWidget = makeWidget(ClosingSection)

export const defaultCoverNikahflixProps = nikahflixSectionProps.cover
export const defaultHeroNikahflixProps = nikahflixSectionProps.hero
export const defaultCoupleNikahflixProps = nikahflixSectionProps.couple
export const defaultEventNikahflixProps = nikahflixSectionProps.event
export const defaultGalleryNikahflixProps = nikahflixSectionProps.gallery
export const defaultStoryNikahflixProps = nikahflixSectionProps.story
export const defaultRsvpNikahflixProps = nikahflixSectionProps.rsvp
export const defaultGiftNikahflixProps = nikahflixSectionProps.gift
export const defaultClosingNikahflixProps = nikahflixSectionProps.closing
