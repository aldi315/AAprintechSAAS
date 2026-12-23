/**
 * Data contoh untuk canvas editor & halaman /preview, mengikuti jenis acara preset.
 * Tema pasangan memakai PREMIUM_SAMPLE_DATA; tema satu nama (ulang tahun, khitanan,
 * wisuda, seminar, …) memakai nama, acara, dan foto demonya sendiri.
 */
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'
import { EVENT_PRESET_IDS } from '@/presentation/invitation/templates/event/presets'
import { PREMIUM_SAMPLE_DATA } from './premium'
import { EVENT_DEMO, EVENT_DEMO_NAME, eventFamilyOf } from './event'
import { ACARA_DEMO } from './acara'

const HOME = 'Rumah Bpk. Dio Achmad, Jl. Lambung Mangkurat No. 21, Banjarmasin'

function single(name: string, events: { name: string; at: string; location: string }[], gallery: string[]): InvitationRenderDTO {
  return {
    ...PREMIUM_SAMPLE_DATA,
    groomName: name,
    brideName: '',
    coverImage: gallery[0] ?? null,
    gallery: gallery.map((url) => ({ url })),
    events: events.map((e, i) => ({
      id: `e${i + 1}`, name: e.name, startTime: new Date(e.at).toISOString(), endTime: null,
      location: e.location, mapsUrl: 'https://maps.google.com/?q=Banjarmasin', dresscode: null, note: null,
    })),
  }
}

const SAMPLES: Record<string, InvitationRenderDTO> = Object.fromEntries([
  ...EVENT_PRESET_IDS.map((id) => {
    const demo = EVENT_DEMO[eventFamilyOf(id)]
    return [id, single(EVENT_DEMO_NAME[id] ?? demo.name, [{ name: demo.event, at: demo.at, location: HOME }], demo.gallery)]
  }),
  ...Object.entries(ACARA_DEMO).map(([id, demo]) => [id, single(demo.name, demo.events, demo.gallery)]),
])

export const sampleDataFor = (preset: unknown): InvitationRenderDTO => SAMPLES[String(preset)] ?? PREMIUM_SAMPLE_DATA
