import React from 'react'
// Floral Garden
import { CoverWidget, defaultCoverProps } from './floral-garden/CoverWidget'
import { HeroWidget, defaultHeroProps } from './floral-garden/HeroWidget'
import { TextWidget, defaultTextProps } from './floral-garden/TextWidget'
import { ClosingWidget, defaultClosingProps } from './floral-garden/ClosingWidget'
import { SpacerWidget, defaultSpacerProps } from './floral-garden/SpacerWidget'
import { CoupleWidget, defaultCoupleProps } from './floral-garden/CoupleWidget'
import { EventWidget, defaultEventProps } from './floral-garden/EventWidget'
import { CountdownWidget, defaultCountdownProps } from './floral-garden/CountdownWidget'
import { GalleryWidget, defaultGalleryProps } from './floral-garden/GalleryWidget'
import { GiftWidget, defaultGiftProps } from './floral-garden/GiftWidget'
import { MusicWidget, defaultMusicProps } from './floral-garden/MusicWidget'
import { RsvpWidget, defaultRsvpProps } from './floral-garden/RsvpWidget'

// Modern Minimalist
import { CoverMinimalistWidget, defaultCoverMinimalistProps } from './modern-minimalist/CoverWidget'
import { HeroMinimalistWidget, defaultHeroMinimalistProps } from './modern-minimalist/HeroWidget'
import { CoupleMinimalistWidget, defaultCoupleMinimalistProps } from './modern-minimalist/CoupleWidget'
import { EventMinimalistWidget, defaultEventMinimalistProps } from './modern-minimalist/EventWidget'
import { GalleryMinimalistWidget, defaultGalleryMinimalistProps } from './modern-minimalist/GalleryWidget'

// Nikahflix
import {
  CoverNikahflixWidget, defaultCoverNikahflixProps,
  HeroNikahflixWidget, defaultHeroNikahflixProps,
  CoupleNikahflixWidget, defaultCoupleNikahflixProps,
  EventNikahflixWidget, defaultEventNikahflixProps,
  GalleryNikahflixWidget, defaultGalleryNikahflixProps,
  StoryNikahflixWidget, defaultStoryNikahflixProps,
  RsvpNikahflixWidget, defaultRsvpNikahflixProps,
  GiftNikahflixWidget, defaultGiftNikahflixProps,
  ClosingNikahflixWidget, defaultClosingNikahflixProps,
} from './nikahflix'

// Kencana Jawi
import {
  CoverKencanaWidget, defaultCoverKencanaProps,
  HeroKencanaWidget, defaultHeroKencanaProps,
  QuoteKencanaWidget, defaultQuoteKencanaProps,
  CoupleKencanaWidget, defaultCoupleKencanaProps,
  EventKencanaWidget, defaultEventKencanaProps,
  StoryKencanaWidget, defaultStoryKencanaProps,
  GalleryKencanaWidget, defaultGalleryKencanaProps,
  RsvpKencanaWidget, defaultRsvpKencanaProps,
  GiftKencanaWidget, defaultGiftKencanaProps,
  ClosingKencanaWidget, defaultClosingKencanaProps,
} from './kencana-jawi'

// Spotiviw
import {
  CoverSpotiviwWidget, defaultCoverSpotiviwProps,
  HeroSpotiviwWidget, defaultHeroSpotiviwProps,
  CoupleSpotiviwWidget, defaultCoupleSpotiviwProps,
  EventSpotiviwWidget, defaultEventSpotiviwProps,
  StorySpotiviwWidget, defaultStorySpotiviwProps,
  GallerySpotiviwWidget, defaultGallerySpotiviwProps,
  RsvpSpotiviwWidget, defaultRsvpSpotiviwProps,
  GiftSpotiviwWidget, defaultGiftSpotiviwProps,
  ClosingSpotiviwWidget, defaultClosingSpotiviwProps,
  PlayerSpotiviwWidget, defaultPlayerSpotiviwProps,
} from './spotiviw'

// Premium 01–19
import {
  CoverPremiumWidget, defaultCoverPremiumProps,
  CouplePremiumWidget, defaultCouplePremiumProps,
  StoryPremiumWidget, defaultStoryPremiumProps,
  GalleryPremiumWidget, defaultGalleryPremiumProps,
  QuotePremiumWidget, defaultQuotePremiumProps,
  EventPremiumWidget, defaultEventPremiumProps,
  RsvpPremiumWidget, defaultRsvpPremiumProps,
  GiftPremiumWidget, defaultGiftPremiumProps,
  ClosingPremiumWidget, defaultClosingPremiumProps,
  NavPremiumWidget, defaultNavPremiumProps,
} from './premium'

export type WidgetType = 
  // Base / Floral Garden
  | 'cover' | 'hero' | 'text' | 'spacer' | 'couple' | 'event' | 'countdown' | 'gallery' | 'gift' | 'music' | 'rsvp' | 'closing'
  // Modern Minimalist
  | 'cover_minimalist' | 'hero_minimalist' | 'couple_minimalist' | 'event_minimalist' | 'gallery_minimalist'
  // Nikahflix
  | 'cover_nikahflix' | 'hero_nikahflix' | 'couple_nikahflix' | 'event_nikahflix' | 'gallery_nikahflix'
  | 'story_nikahflix' | 'rsvp_nikahflix' | 'gift_nikahflix' | 'closing_nikahflix'
  // Kencana Jawi
  | 'cover_kencana' | 'hero_kencana' | 'quote_kencana' | 'couple_kencana' | 'event_kencana'
  | 'story_kencana' | 'gallery_kencana' | 'rsvp_kencana' | 'gift_kencana' | 'closing_kencana'
  // Spotiviw
  | 'cover_spotiviw' | 'hero_spotiviw' | 'couple_spotiviw' | 'event_spotiviw' | 'story_spotiviw'
  | 'gallery_spotiviw' | 'rsvp_spotiviw' | 'gift_spotiviw' | 'closing_spotiviw' | 'player_spotiviw'
  // Premium 01–19
  | 'cover_premium' | 'couple_premium' | 'story_premium' | 'gallery_premium' | 'quote_premium' | 'event_premium' | 'rsvp_premium' | 'gift_premium' | 'closing_premium' | 'nav_premium'

export interface WidgetData {
  id: string
  type: WidgetType
  props: any
}

export const WIDGET_REGISTRY = {
  cover: {
    name: 'Cover',
    component: CoverWidget,
    defaultProps: defaultCoverProps,
    icon: 'BookOpen'
  },
  hero: {
    name: 'Hero Cover',
    component: HeroWidget,
    defaultProps: defaultHeroProps,
    icon: 'Image'
  },
  couple: {
    name: 'Mempelai (Couple)',
    component: CoupleWidget,
    defaultProps: defaultCoupleProps,
    icon: 'Heart'
  },
  event: {
    name: 'Jadwal Acara',
    component: EventWidget,
    defaultProps: defaultEventProps,
    icon: 'Calendar'
  },
  countdown: {
    name: 'Hitung Mundur',
    component: CountdownWidget,
    defaultProps: defaultCountdownProps,
    icon: 'Clock'
  },
  gallery: {
    name: 'Galeri Foto',
    component: GalleryWidget,
    defaultProps: defaultGalleryProps,
    icon: 'LayoutGrid'
  },
  gift: {
    name: 'Wedding Gift',
    component: GiftWidget,
    defaultProps: defaultGiftProps,
    icon: 'Gift'
  },
  text: {
    name: 'Text Block',
    component: TextWidget,
    defaultProps: defaultTextProps,
    icon: 'Type'
  },
  spacer: {
    name: 'Spacer',
    component: SpacerWidget,
    defaultProps: defaultSpacerProps,
    icon: 'MoveVertical'
  },
  music: {
    name: 'Music',
    component: MusicWidget,
    defaultProps: defaultMusicProps,
    icon: 'Music'
  },
  rsvp: {
    name: 'RSVP Form',
    component: RsvpWidget,
    defaultProps: defaultRsvpProps,
    icon: 'MailOpen' // MailOpen or MessageSquare
  },
  closing: {
    name: 'Penutup (Closing)',
    component: ClosingWidget,
    defaultProps: defaultClosingProps,
    icon: 'Heart'
  },

  // --- MODERN MINIMALIST ---
  cover_minimalist: {
    name: 'Cover (Minimalist)',
    component: CoverMinimalistWidget,
    defaultProps: defaultCoverMinimalistProps,
    icon: 'BookOpen'
  },
  hero_minimalist: {
    name: 'Hero (Minimalist)',
    component: HeroMinimalistWidget,
    defaultProps: defaultHeroMinimalistProps,
    icon: 'Image'
  },
  couple_minimalist: {
    name: 'Mempelai (Minimalist)',
    component: CoupleMinimalistWidget,
    defaultProps: defaultCoupleMinimalistProps,
    icon: 'Heart'
  },
  event_minimalist: {
    name: 'Jadwal Acara (Minimalist)',
    component: EventMinimalistWidget,
    defaultProps: defaultEventMinimalistProps,
    icon: 'Calendar'
  },
  gallery_minimalist: {
    name: 'Galeri (Minimalist)',
    component: GalleryMinimalistWidget,
    defaultProps: defaultGalleryMinimalistProps,
    icon: 'LayoutGrid'
  },

  // --- NIKAHFLIX ---
  cover_nikahflix: {
    name: 'Cover (Nikahflix)',
    component: CoverNikahflixWidget,
    defaultProps: defaultCoverNikahflixProps,
    icon: 'BookOpen'
  },
  hero_nikahflix: {
    name: 'Hero Banner (Nikahflix)',
    component: HeroNikahflixWidget,
    defaultProps: defaultHeroNikahflixProps,
    icon: 'Image'
  },
  couple_nikahflix: {
    name: 'Mempelai (Nikahflix)',
    component: CoupleNikahflixWidget,
    defaultProps: defaultCoupleNikahflixProps,
    icon: 'Heart'
  },
  event_nikahflix: {
    name: 'Jadwal Acara (Nikahflix)',
    component: EventNikahflixWidget,
    defaultProps: defaultEventNikahflixProps,
    icon: 'Calendar'
  },
  gallery_nikahflix: {
    name: 'Galeri (Nikahflix)',
    component: GalleryNikahflixWidget,
    defaultProps: defaultGalleryNikahflixProps,
    icon: 'LayoutGrid'
  },
  story_nikahflix: {
    name: 'Love Story (Nikahflix)',
    component: StoryNikahflixWidget,
    defaultProps: defaultStoryNikahflixProps,
    icon: 'Clapperboard'
  },
  rsvp_nikahflix: {
    name: 'RSVP (Nikahflix)',
    component: RsvpNikahflixWidget,
    defaultProps: defaultRsvpNikahflixProps,
    icon: 'MailOpen'
  },
  gift_nikahflix: {
    name: 'Wedding Gift (Nikahflix)',
    component: GiftNikahflixWidget,
    defaultProps: defaultGiftNikahflixProps,
    icon: 'Gift'
  },
  closing_nikahflix: {
    name: 'Penutup (Nikahflix)',
    component: ClosingNikahflixWidget,
    defaultProps: defaultClosingNikahflixProps,
    icon: 'Type'
  },
  // --- KENCANA JAWI ---
  cover_kencana: {
    name: 'Cover (Kencana Jawi)',
    component: CoverKencanaWidget,
    defaultProps: defaultCoverKencanaProps,
    icon: 'BookOpen'
  },
  hero_kencana: {
    name: 'Hero Gapura (Kencana Jawi)',
    component: HeroKencanaWidget,
    defaultProps: defaultHeroKencanaProps,
    icon: 'Image'
  },
  quote_kencana: {
    name: 'Ayat / Kutipan (Kencana Jawi)',
    component: QuoteKencanaWidget,
    defaultProps: defaultQuoteKencanaProps,
    icon: 'Quote'
  },
  couple_kencana: {
    name: 'Mempelai (Kencana Jawi)',
    component: CoupleKencanaWidget,
    defaultProps: defaultCoupleKencanaProps,
    icon: 'Heart'
  },
  event_kencana: {
    name: 'Acara & Countdown (Kencana Jawi)',
    component: EventKencanaWidget,
    defaultProps: defaultEventKencanaProps,
    icon: 'Calendar'
  },
  story_kencana: {
    name: 'Kisah Kasih (Kencana Jawi)',
    component: StoryKencanaWidget,
    defaultProps: defaultStoryKencanaProps,
    icon: 'BookOpen'
  },
  gallery_kencana: {
    name: 'Galeri (Kencana Jawi)',
    component: GalleryKencanaWidget,
    defaultProps: defaultGalleryKencanaProps,
    icon: 'LayoutGrid'
  },
  rsvp_kencana: {
    name: 'RSVP & Ucapan (Kencana Jawi)',
    component: RsvpKencanaWidget,
    defaultProps: defaultRsvpKencanaProps,
    icon: 'MailOpen'
  },
  gift_kencana: {
    name: 'Amplop Digital (Kencana Jawi)',
    component: GiftKencanaWidget,
    defaultProps: defaultGiftKencanaProps,
    icon: 'Gift'
  },
  closing_kencana: {
    name: 'Penutup (Kencana Jawi)',
    component: ClosingKencanaWidget,
    defaultProps: defaultClosingKencanaProps,
    icon: 'Type'
  },

  // --- SPOTIVIW ---
  cover_spotiviw: {
    name: 'Cover (Spotiviw)',
    component: CoverSpotiviwWidget,
    defaultProps: defaultCoverSpotiviwProps,
    icon: 'Image'
  },
  hero_spotiviw: {
    name: 'Now Playing & Countdown (Spotiviw)',
    component: HeroSpotiviwWidget,
    defaultProps: defaultHeroSpotiviwProps,
    icon: 'Music'
  },
  couple_spotiviw: {
    name: 'Mempelai (Spotiviw)',
    component: CoupleSpotiviwWidget,
    defaultProps: defaultCoupleSpotiviwProps,
    icon: 'Users'
  },
  event_spotiviw: {
    name: 'Waktu & Lokasi (Spotiviw)',
    component: EventSpotiviwWidget,
    defaultProps: defaultEventSpotiviwProps,
    icon: 'Calendar'
  },
  story_spotiviw: {
    name: 'Love Story Tracklist (Spotiviw)',
    component: StorySpotiviwWidget,
    defaultProps: defaultStorySpotiviwProps,
    icon: 'Type'
  },
  gallery_spotiviw: {
    name: 'Love Mix Galeri (Spotiviw)',
    component: GallerySpotiviwWidget,
    defaultProps: defaultGallerySpotiviwProps,
    icon: 'Image'
  },
  rsvp_spotiviw: {
    name: 'RSVP & Ucapan (Spotiviw)',
    component: RsvpSpotiviwWidget,
    defaultProps: defaultRsvpSpotiviwProps,
    icon: 'MessageSquare'
  },
  gift_spotiviw: {
    name: 'Digital Gift (Spotiviw)',
    component: GiftSpotiviwWidget,
    defaultProps: defaultGiftSpotiviwProps,
    icon: 'Gift'
  },
  closing_spotiviw: {
    name: 'Penutup & Live Streaming (Spotiviw)',
    component: ClosingSpotiviwWidget,
    defaultProps: defaultClosingSpotiviwProps,
    icon: 'Type'
  },
  player_spotiviw: {
    name: 'Mini Player & Navigasi (Spotiviw)',
    component: PlayerSpotiviwWidget,
    defaultProps: defaultPlayerSpotiviwProps,
    icon: 'Music'
  },

  // --- PREMIUM 01–19 (gaya via props.preset) ---
  cover_premium: {
    name: 'Cover (Premium)',
    component: CoverPremiumWidget,
    defaultProps: defaultCoverPremiumProps,
    icon: 'Image'
  },
  couple_premium: {
    name: 'Mempelai (Premium)',
    component: CouplePremiumWidget,
    defaultProps: defaultCouplePremiumProps,
    icon: 'Users'
  },
  story_premium: {
    name: 'Love Story (Premium)',
    component: StoryPremiumWidget,
    defaultProps: defaultStoryPremiumProps,
    icon: 'Type'
  },
  gallery_premium: {
    name: 'Galeri (Premium)',
    component: GalleryPremiumWidget,
    defaultProps: defaultGalleryPremiumProps,
    icon: 'Image'
  },
  quote_premium: {
    name: 'Kutipan Ayat (Premium)',
    component: QuotePremiumWidget,
    defaultProps: defaultQuotePremiumProps,
    icon: 'Type'
  },
  event_premium: {
    name: 'Acara & Countdown (Premium)',
    component: EventPremiumWidget,
    defaultProps: defaultEventPremiumProps,
    icon: 'Calendar'
  },
  rsvp_premium: {
    name: 'Doa & Ucapan (Premium)',
    component: RsvpPremiumWidget,
    defaultProps: defaultRsvpPremiumProps,
    icon: 'MessageSquare'
  },
  gift_premium: {
    name: 'Hadiah Pernikahan (Premium)',
    component: GiftPremiumWidget,
    defaultProps: defaultGiftPremiumProps,
    icon: 'Gift'
  },
  closing_premium: {
    name: 'Penutup (Premium)',
    component: ClosingPremiumWidget,
    defaultProps: defaultClosingPremiumProps,
    icon: 'Type'
  },
  nav_premium: {
    name: 'Navigasi Bawah (Premium)',
    component: NavPremiumWidget,
    defaultProps: defaultNavPremiumProps,
    icon: 'Type'
  }
}
