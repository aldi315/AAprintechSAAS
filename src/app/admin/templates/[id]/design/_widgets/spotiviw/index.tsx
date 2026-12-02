'use client'
/**
 * Spotiviw widgets — editor canvas merender komponen publik yang sama
 * dengan data contoh, sehingga preview di editor identik dengan undangan.
 */
import React from 'react'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { spotiviwSectionProps, SPOTIVIW_SAMPLE_DATA, SPOTIVIW_SAMPLE_IMAGES } from '@/presentation/invitation/schemas/default-templates/spotiviw'
import { CoverPanel, CoverScreen } from '@/presentation/invitation/templates/spotiviw/CoverScreen'
import { HeroSection } from '@/presentation/invitation/templates/spotiviw/HeroSection'
import { CoupleSection } from '@/presentation/invitation/templates/spotiviw/CoupleSection'
import { EventSection } from '@/presentation/invitation/templates/spotiviw/EventSection'
import { StorySection } from '@/presentation/invitation/templates/spotiviw/StorySection'
import { GallerySection } from '@/presentation/invitation/templates/spotiviw/GallerySection'
import { RSVPSection } from '@/presentation/invitation/templates/spotiviw/RSVPSection'
import { GiftSection } from '@/presentation/invitation/templates/spotiviw/GiftSection'
import { ClosingSection } from '@/presentation/invitation/templates/spotiviw/ClosingSection'
import { MiniPlayer, MiniPlayerBar } from '@/presentation/invitation/templates/spotiviw/MiniPlayer'

function makeWidget(Section: React.ComponentType<SectionComponentProps>) {
  return function SpotiviwWidget({ props }: { props: Record<string, unknown> }) {
    return <Section data={SPOTIVIW_SAMPLE_DATA} props={props} />
  }
}

export function CoverSpotiviwWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <CoverScreen data={SPOTIVIW_SAMPLE_DATA} props={props} />
  return (
    <CoverPanel
      props={props}
      groomName={SPOTIVIW_SAMPLE_DATA.groomName}
      brideName={SPOTIVIW_SAMPLE_DATA.brideName}
      photos={SPOTIVIW_SAMPLE_IMAGES.gallery}
      className="w-full min-h-[640px]"
    />
  )
}

/** Di canvas editor player ditampilkan statis (tidak fixed) agar tidak menutupi widget lain */
export function PlayerSpotiviwWidget({ props, isPreview = false }: { props: Record<string, unknown>; isPreview?: boolean }) {
  if (isPreview) return <MiniPlayer data={SPOTIVIW_SAMPLE_DATA} props={props} />
  return (
    <div className="py-4" style={{ backgroundColor: (props.bgColor as string) || '#0E0E0E' }}>
      <MiniPlayerBar
        props={props}
        title={(props.title as string) || 'Forever Anthem'}
        artist={(props.artist as string) || 'Natasya & Aditia'}
        cover={(props.imageUrl as string) || SPOTIVIW_SAMPLE_IMAGES.cover}
        playing={false}
        pct={35}
        active="home"
        fixed={false}
      />
    </div>
  )
}

export const HeroSpotiviwWidget = makeWidget(HeroSection)
export const CoupleSpotiviwWidget = makeWidget(CoupleSection)
export const EventSpotiviwWidget = makeWidget(EventSection)
export const StorySpotiviwWidget = makeWidget(StorySection)
export const GallerySpotiviwWidget = makeWidget(GallerySection)
export const RsvpSpotiviwWidget = makeWidget(RSVPSection)
export const GiftSpotiviwWidget = makeWidget(GiftSection)
export const ClosingSpotiviwWidget = makeWidget(ClosingSection)

export const defaultCoverSpotiviwProps = spotiviwSectionProps.cover
export const defaultHeroSpotiviwProps = spotiviwSectionProps.hero
export const defaultCoupleSpotiviwProps = spotiviwSectionProps.couple
export const defaultEventSpotiviwProps = spotiviwSectionProps.event
export const defaultStorySpotiviwProps = spotiviwSectionProps.story
export const defaultGallerySpotiviwProps = spotiviwSectionProps.gallery
export const defaultRsvpSpotiviwProps = spotiviwSectionProps.rsvp
export const defaultGiftSpotiviwProps = spotiviwSectionProps.gift
export const defaultClosingSpotiviwProps = spotiviwSectionProps.closing
export const defaultPlayerSpotiviwProps = spotiviwSectionProps.player
