import { Composition } from 'remotion'
import { FPS, NikahflixPromo, PROMO_DURATION } from './NikahflixPromo'
import { STATUS_DURATION, UndanganStatus } from './undangan/UndanganStatus'
import { TUTORIAL_DURATION, TutorialVideo } from './tutorial/TutorialVideo'

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="UndanganStatus"
        component={UndanganStatus}
        durationInFrames={STATUS_DURATION}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="TutorialUndangan"
        component={TutorialVideo}
        durationInFrames={TUTORIAL_DURATION}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="NikahflixPromo"
        component={NikahflixPromo}
        durationInFrames={PROMO_DURATION}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  )
}
