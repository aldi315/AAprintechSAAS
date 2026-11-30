import { Composition } from 'remotion'
import { FPS, NikahflixPromo, PROMO_DURATION } from './NikahflixPromo'

export function RemotionRoot() {
  return (
    <Composition
      id="NikahflixPromo"
      component={NikahflixPromo}
      durationInFrames={PROMO_DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  )
}
