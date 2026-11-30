import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp } from '../anim'
import { BODY_FONT, DISPLAY_FONT, IMAGES, NF_MUTED, NF_RED } from '../theme'

const ROW_A = [IMAGES.featured, IMAGES.story[0], IMAGES.groom, IMAGES.venue, IMAGES.story[1], IMAGES.featured]
const ROW_B = [IMAGES.closing, IMAGES.bride, IMAGES.story[2], IMAGES.banner, IMAGES.story[0], IMAGES.closing]

const POSTER_W = 330
const POSTER_H = 490
const GAP = 26

function PosterRow({ images, shift, ranked }: { images: string[]; shift: number; ranked?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: GAP, transform: `translateX(${shift}px)` }}>
      {images.map((src, i) => (
        <div
          key={i}
          style={{
            position: 'relative',
            width: POSTER_W,
            height: POSTER_H,
            borderRadius: 12,
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
          }}
        >
          <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent 45%)' }} />
          {ranked && i < 3 && (
            <span
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                background: NF_RED,
                color: '#fff',
                fontFamily: BODY_FONT,
                fontWeight: 900,
                fontSize: 22,
                lineHeight: 1.1,
                textAlign: 'center',
                padding: '8px 12px',
                borderBottomLeftRadius: 8,
              }}
            >
              TOP
              <br />
              10
            </span>
          )}
          {ranked && <span
            style={{
              position: 'absolute',
              left: 18,
              bottom: 10,
              fontFamily: DISPLAY_FONT,
              fontSize: 72,
              color: 'transparent',
              WebkitTextStroke: '3px #fff',
              lineHeight: 1,
            }}
          >
            {i + 1}
          </span>}
        </div>
      ))}
    </div>
  )
}

/** Galeri sebagai baris poster yang bergulir — meniru GallerySection Nikahflix. */
export function GalleryScene() {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  const travel = ROW_A.length * (POSTER_W + GAP) - 1080 + 80
  const a = interpolate(frame, [0, durationInFrames], [40, -travel * 0.75])
  const b = interpolate(frame, [0, durationInFrames], [-travel * 0.75, 40])

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: BODY_FONT, color: '#fff', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ ...fadeUp(frame, fps, 0), padding: '0 80px', marginBottom: 50 }}>
        <p style={{ fontSize: 32, letterSpacing: '0.25em', color: NF_RED, fontWeight: 900, margin: 0, textTransform: 'uppercase' }}>
          Trending Now
        </p>
        <h2 style={{ fontSize: 96, fontWeight: 900, margin: '8px 0 0' }}>Our Moments</h2>
      </div>

      <div style={{ ...fadeUp(frame, fps, 6, 80), marginBottom: 40 }}>
        <PosterRow images={ROW_A} shift={a} ranked />
      </div>
      <div style={fadeUp(frame, fps, 14, 80)}>
        <PosterRow images={ROW_B} shift={b} />
      </div>

      <p style={{ ...fadeUp(frame, fps, 24), fontSize: 36, color: NF_MUTED, padding: '0 80px', margin: '60px 0 0', lineHeight: 1.4 }}>
        Foto prewedding tampil seperti katalog film favorit tamu.
      </p>
    </AbsoluteFill>
  )
}
