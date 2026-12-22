import React, { useState } from 'react'
import { WIDGET_REGISTRY, WidgetType } from '../_widgets'
import { Image as ImageIcon, Type, MoveVertical, Plus, Heart, Calendar, Clock, LayoutGrid, Gift, MailOpen, Search, BookOpen, Music, Clapperboard, Quote, ChevronDown, ChevronRight } from 'lucide-react'

// Simple icon map for now
const ICONS: Record<string, React.ReactNode> = {
  Image: <ImageIcon className="w-5 h-5" />,
  Type: <Type className="w-5 h-5" />,
  MoveVertical: <MoveVertical className="w-5 h-5" />,
  Heart: <Heart className="w-5 h-5" />,
  Calendar: <Calendar className="w-5 h-5" />,
  Clock: <Clock className="w-5 h-5" />,
  LayoutGrid: <LayoutGrid className="w-5 h-5" />,
  Gift: <Gift className="w-5 h-5" />,
  MailOpen: <MailOpen className="w-5 h-5" />,
  BookOpen: <BookOpen className="w-5 h-5" />,
  Music: <Music className="w-5 h-5" />,
  Clapperboard: <Clapperboard className="w-5 h-5" />,
  Quote: <Quote className="w-5 h-5" />
}

/** Keluarga komponen. Floral Garden = komponen tanpa akhiran (template lama). */
type Family = 'general' | 'premium' | 'floral' | 'minimalist' | 'nikahflix' | 'kencana' | 'spotiviw'

const GENERAL_KEYS = ['text', 'spacer', 'gift', 'rsvp', 'music']

const familyOf = (key: string): Family => {
  if (GENERAL_KEYS.includes(key)) return 'general'
  if (key.endsWith('_premium')) return 'premium'
  if (key.endsWith('_minimalist')) return 'minimalist'
  if (key.endsWith('_nikahflix')) return 'nikahflix'
  if (key.endsWith('_kencana')) return 'kencana'
  if (key.endsWith('_spotiviw')) return 'spotiviw'
  return 'floral'
}

const GROUPS: { family: Family; name: string; hint?: string }[] = [
  { family: 'general', name: 'Umum', hint: 'Bisa dipakai di semua tema' },
  { family: 'premium', name: 'Premium', hint: 'Dipakai sebagian besar tema (Premium, Luxury, Adat, Floral, Minimalist, Birthday, dll.)' },
  { family: 'floral', name: 'Floral Garden (template lama)' },
  { family: 'minimalist', name: 'Modern Minimalist (template lama)' },
  { family: 'nikahflix', name: 'Nikahflix' },
  { family: 'kencana', name: 'Kencana Jawi' },
  { family: 'spotiviw', name: 'Spotiviw' },
]

export function SidebarLeft({ onAddWidget, sections = [] }: { onAddWidget: (w: any) => void; sections?: { type: string }[] }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  // Keluarga yang dipakai template ini (selain komponen umum). Kosong = template baru, tampilkan semua.
  const usedFamilies = new Set(sections.map((s) => familyOf(s.type)).filter((f) => f !== 'general'))
  const filtering = usedFamilies.size > 0 && !showAll

  const filteredWidgets = Object.entries(WIDGET_REGISTRY).filter(([, widget]) =>
    widget.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const groups = GROUPS
    .filter((g) => !filtering || g.family === 'general' || usedFamilies.has(g.family))
    .map((g) => ({ ...g, items: filteredWidgets.filter(([key]) => familyOf(key) === g.family) }))

  const toggleGroup = (name: string) => setCollapsed((prev) => ({ ...prev, [name]: !prev[name] }))

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col shrink-0 h-full">
      <div className="p-4 border-b border-border flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Komponen</h2>
          <p className="text-xs text-muted-foreground mt-1">Klik untuk menambahkan ke kanvas</p>
        </div>
        
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Cari komponen..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-background border border-input rounded-lg text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all"
          />
        </div>
      </div>
      
      <div className="p-3 flex-1 overflow-y-auto space-y-4">
        {usedFamilies.size > 0 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="w-full rounded-lg border border-dashed border-border px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted"
          >
            {showAll
              ? 'Tampilkan komponen tema ini saja'
              : 'Hanya komponen yang cocok dengan template ini. Tampilkan semua komponen →'}
          </button>
        )}
        {filteredWidgets.length > 0 ? (
          groups.map((group) => {
            if (group.items.length === 0) return null
            const isExpanded = !collapsed[group.name]

            return (
              <div key={group.name} className="space-y-2">
                <button 
                  onClick={() => toggleGroup(group.name)}
                  className="flex items-center gap-2 w-full px-1 mb-1 text-left"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-muted-foreground" />
                  )}
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {group.name}
                  </h3>
                </button>
                {isExpanded && group.hint && <p className="px-1 -mt-1 text-[11px] leading-snug text-muted-foreground">{group.hint}</p>}
                
                {isExpanded && (
                  <div className="space-y-2 pl-1">
                    {group.items.map(([key, widget]) => (
                      <button
                        key={key}
                        onClick={() => onAddWidget({ type: key as WidgetType, props: widget.defaultProps })}
                        className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent hover:shadow-sm transition-all group bg-card text-left"
                      >
                        <div className="p-2 rounded-lg bg-muted text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                          {ICONS[widget.icon] || <Plus className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground group-hover:text-primary">{widget.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <div className="text-center p-4 text-sm text-muted-foreground">
            Komponen tidak ditemukan
          </div>
        )}
      </div>
    </div>
  )
}
