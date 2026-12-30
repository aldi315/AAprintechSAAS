'use client'
/** Pratinjau di dalam editor template: tampilan undangan asli dengan data contoh. */
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'
import { LiveInvitation } from '@/app/invitation/[slug]/LiveInvitation'
import { KENCANA_JAWI_SAMPLE_DATA } from '@/presentation/invitation/schemas/default-templates/kencana-jawi'
import { sampleDataFor } from '@/presentation/invitation/schemas/default-templates/sample-data'
import { SPOTIVIW_SAMPLE_DATA } from '@/presentation/invitation/schemas/default-templates/spotiviw'
import { NIKAHFLIX_SAMPLE_DATA } from '../../admin/templates/[id]/design/_widgets/nikahflix'

function sampleFor(sections: { type: string; props?: Record<string, unknown> }[]): InvitationRenderDTO {
  const uses = (family: string) => sections.some((s) => s.type.endsWith(`_${family}`))
  if (uses('nikahflix')) return NIKAHFLIX_SAMPLE_DATA
  if (uses('kencana')) return KENCANA_JAWI_SAMPLE_DATA
  if (uses('spotiviw')) return SPOTIVIW_SAMPLE_DATA
  return sampleDataFor(sections.find((s) => s.props?.preset)?.props?.preset)
}

export function TemplateLive({ themeConfig }: { themeConfig: Record<string, unknown> }) {
  const sections = Array.isArray(themeConfig.sections) ? themeConfig.sections : []
  const data = sampleFor(sections)
  return <LiveInvitation data={{ ...data, template: { ...data.template, themeConfig } }} draftLabel={null} />
}
