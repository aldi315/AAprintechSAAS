import { Fragment } from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { TransitionSeries, linearTiming } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { ContentScene, CtaScene, GuestLinkScene, HookScene, RsvpScene, TemplatesScene } from './scenes'

const T = 12 // durasi transisi (frame)

const SCENES = [
  { id: 'hook', frames: 105, Component: HookScene },
  { id: 'link', frames: 150, Component: GuestLinkScene },
  { id: 'templates', frames: 150, Component: TemplatesScene },
  { id: 'content', frames: 165, Component: ContentScene },
  { id: 'rsvp', frames: 150, Component: RsvpScene },
  { id: 'cta', frames: 210, Component: CtaScene },
]

// 29 detik: muat dalam satu slot status
export const STATUS_DURATION = SCENES.reduce((sum, s) => sum + s.frames, 0) - T * (SCENES.length - 1)

/** Video status WhatsApp (9:16) untuk promosi undangan digital AA Printech */
export function UndanganStatus() {
  return (
    <AbsoluteFill style={{ backgroundColor: '#2E1D08' }}>
      <Audio src={staticFile('undangan/musik.mp3')} />
      <TransitionSeries>
        {SCENES.map(({ id, frames, Component }, i) => (
          <Fragment key={id}>
            {i > 0 && (
              <TransitionSeries.Transition
                presentation={i % 2 === 0 ? fade() : slide({ direction: 'from-bottom' })}
                timing={linearTiming({ durationInFrames: T })}
              />
            )}
            <TransitionSeries.Sequence durationInFrames={frames}>
              <Component />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  )
}
