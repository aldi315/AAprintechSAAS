import { AbsoluteFill } from 'remotion'
import { TransitionSeries, linearTiming } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { IntroScene } from './scenes/IntroScene'
import { ProfileScene } from './scenes/ProfileScene'
import { HeroScene } from './scenes/HeroScene'
import { EpisodesScene } from './scenes/EpisodesScene'
import { GalleryScene } from './scenes/GalleryScene'
import { FeaturesScene } from './scenes/FeaturesScene'
import { CtaScene } from './scenes/CtaScene'

export const FPS = 30
const T = 15 // durasi transisi (frame)

const SCENES = [
  { id: 'intro', frames: 90, Component: IntroScene },
  { id: 'profile', frames: 120, Component: ProfileScene },
  { id: 'hero', frames: 180, Component: HeroScene },
  { id: 'episodes', frames: 150, Component: EpisodesScene },
  { id: 'gallery', frames: 130, Component: GalleryScene },
  { id: 'features', frames: 150, Component: FeaturesScene },
  { id: 'cta', frames: 170, Component: CtaScene },
] as const

export const PROMO_DURATION = SCENES.reduce((sum, s) => sum + s.frames, 0) - T * (SCENES.length - 1)

const transitionFor = (i: number) => (i % 2 === 0 ? fade() : slide({ direction: 'from-right' }))

/** Video promo vertikal (Reels/TikTok/Shorts) bertema Nikahflix untuk aaprintech.com */
export function NikahflixPromo() {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <TransitionSeries>
        {SCENES.flatMap(({ id, frames, Component }, i) => {
          const seq = (
            <TransitionSeries.Sequence key={id} durationInFrames={frames}>
              <Component />
            </TransitionSeries.Sequence>
          )
          if (i === SCENES.length - 1) return [seq]
          return [
            seq,
            <TransitionSeries.Transition key={`${id}-t`} presentation={transitionFor(i)} timing={linearTiming({ durationInFrames: T })} />,
          ]
        })}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
