import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp } from '../anim'
import { PlayIcon } from '../components'
import { BODY_FONT, IMAGES, NF_MUTED, NF_RED } from '../theme'

const EPISODES = [
  { title: 'Awal Pertemuan', date: '2019', duration: '24m', description: 'Obrolan singkat di perpustakaan kampus jadi awal cerita panjang ini.' },
  { title: 'Melangkah ke Lamaran', date: '2024', duration: '31m', description: 'Dua keluarga dipertemukan dalam acara lamaran yang hangat.' },
  { title: 'Janji Sehidup Semati', date: '2026', duration: '45m', description: 'Season terbaik baru saja dimulai. Saksikan hari bahagia kami.' },
]

/** Kisah cinta sebagai daftar episode — meniru StorySection Nikahflix. */
export function EpisodesScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: BODY_FONT, color: '#fff', padding: '200px 80px 0' }}>
      <div style={fadeUp(frame, fps, 0)}>
        <h2 style={{ fontSize: 96, fontWeight: 900, margin: 0 }}>Our Love</h2>
        <p style={{ fontSize: 36, color: NF_MUTED, margin: '10px 0 70px' }}>Season 1 · {EPISODES.length} Episode</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
        {EPISODES.map((ep, i) => {
          const delay = 12 + i * 16
          const watched = interpolate(frame, [delay + 10, delay + 60], [0, i === 2 ? 0.35 : 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
          return (
            <div key={ep.title} style={{ ...fadeUp(frame, fps, delay, 80) }}>
              <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
                <span style={{ fontSize: 64, fontWeight: 900, color: NF_MUTED, width: 50 }}>{i + 1}</span>
                <div style={{ position: 'relative', width: 400, height: 240, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                  <Img src={IMAGES.story[i]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(0,0,0,0.25)',
                    }}
                  >
                    <div
                      style={{
                        width: 90,
                        height: 90,
                        borderRadius: '50%',
                        border: '3px solid #fff',
                        background: 'rgba(0,0,0,0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <PlayIcon size={44} />
                    </div>
                  </div>
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: '#555' }}>
                    <div style={{ width: `${watched * 100}%`, height: '100%', background: NF_RED }} />
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 46, fontWeight: 700, margin: 0, lineHeight: 1.15 }}>{ep.title}</p>
                  <p style={{ fontSize: 30, color: NF_MUTED, margin: '12px 0 0' }}>
                    {ep.date} · {ep.duration}
                  </p>
                </div>
              </div>
              <p style={{ fontSize: 32, color: '#D2D2D2', lineHeight: 1.45, margin: '24px 0 0' }}>{ep.description}</p>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}
