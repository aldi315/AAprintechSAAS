'use client'

import React from 'react'
import { textStylesCss } from '@/lib/text-styles'
import { PREMIUM_FONTS } from '@/presentation/invitation/templates/premium/fonts'
import { WIDGET_REGISTRY, WidgetData } from '../../admin/templates/[id]/design/_widgets'

interface ClientPreviewProps {
  sections: WidgetData[]
}

// Keluarga yang pratinjaunya memakai komponen undangan asli, jadi letak teksnya sama.
// Widget template lama susunannya berbeda; gayanya bisa mengenai teks yang salah.
const SAME_MARKUP = /_(premium|nikahflix|kencana|spotiviw)$/

export function ClientPreview({ sections }: ClientPreviewProps) {
  const textCss = textStylesCss(sections.filter((s) => SAME_MARKUP.test(s.type)), PREMIUM_FONTS)

  return (
    <div className="w-full min-h-screen bg-white relative overflow-x-hidden flex flex-col">
      {textCss && <style dangerouslySetInnerHTML={{ __html: textCss }} />}
      {sections.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          Template masih kosong
          </div>
        ) : (
          sections.map(section => {
            const widgetDef = WIDGET_REGISTRY[section.type]
            if (!widgetDef) return null
            const WidgetComponent = widgetDef.component
            // Merge default props with stored props
            const mergedProps = { ...widgetDef.defaultProps, ...(section.props || {}) }
            
            return (
              <section key={section.id} id={`section-${section.id}`}>
                <WidgetComponent props={mergedProps} isPreview={true} />
              </section>
            )
          })
        )}
    </div>
  )
}
