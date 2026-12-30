import React, { useState, useEffect } from 'react'
import { WidgetData } from '../_widgets'
import { Trash2, Layers, Settings2 } from 'lucide-react'
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { FieldStyleButton, FieldStylePanel, TextStyleScope, type TextScope } from '@/presentation/components/text-style/FieldStyle'
import { OtherTexts } from '@/presentation/components/text-style/OtherTexts'
import { SidebarLayerItem } from './SidebarLayerItem'
import { ImagePickerField } from './ImagePickerField'
import { MusicPickerField } from './MusicPickerField'
import { PREMIUM_PRESETS } from '@/presentation/invitation/templates/premium/presets'
import { LUXURY_PRESETS } from '@/presentation/invitation/templates/luxury/presets'
import { ADAT_PRESETS } from '@/presentation/invitation/templates/adat/presets'
import { FLORAL_PRESETS } from '@/presentation/invitation/templates/floral/presets'
import { MINIMALIST_PRESETS } from '@/presentation/invitation/templates/minimalist/presets'
import { FACELESS_PRESETS } from '@/presentation/invitation/templates/faceless/presets'
import { STANDAR_PRESETS } from '@/presentation/invitation/templates/standar/presets'
import { WATERCOLOR_PRESETS } from '@/presentation/invitation/templates/watercolor/presets'
import { ENGAGEMENT_PRESETS } from '@/presentation/invitation/templates/engagement/presets'
import { EVENT_PRESETS } from '@/presentation/invitation/templates/event/presets'
import { ACARA_PRESETS } from '@/presentation/invitation/templates/acara/presets'

interface SidebarRightProps {
  sections: WidgetData[]
  activeId: string | null
  onSelect: (id: string | null) => void
  onReorder: (oldIndex: number, newIndex: number) => void
  onUpdate: (id: string, newProps: any) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
  /** Pengaturan gaya teks di label isian */
  textScope: TextScope
}

export function SidebarRight({ sections, activeId, onSelect, onReorder, onUpdate, onDelete, onDuplicate, textScope }: SidebarRightProps) {
  const [tab, setTab] = useState<'layers' | 'properties'>('layers')
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Auto-switch to properties when a widget is selected
  useEffect(() => {
    if (activeId) {
      setTab('properties')
    }
  }, [activeId])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id)
      const newIndex = sections.findIndex(s => s.id === over.id)
      onReorder(oldIndex, newIndex)
    }
  }

  const renderLayers = () => {
    if (sections.length === 0) {
      return (
        <div className="text-center text-muted-foreground mt-20">
          <Layers className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm">Belum ada layer.</p>
        </div>
      )
    }

    if (!isMounted) return null

    return (
      <DndContext 
        id="dnd-sidebar-right"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={sections.map(s => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2 p-4">
            {sections.map((section) => (
              <SidebarLayerItem 
                key={section.id} 
                section={section}
                isActive={activeId === section.id}
                onClick={() => onSelect(section.id)}
                onDelete={() => onDelete(section.id)}
                onDuplicate={() => onDuplicate(section.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    )
  }

  const renderProperties = () => {
    const activeSection = sections.find(s => s.id === activeId)

    if (!activeSection) {
      return (
        <div className="text-center text-muted-foreground mt-20 px-6">
          <Settings2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm">Klik layer untuk melihat propertinya.</p>
        </div>
      )
    }

    const { id, type, props } = activeSection

    const handleChange = (key: string, value: any) => {
      onUpdate(id, { ...props, [key]: value })
    }

    const renderField = (key: string, value: any) => {
      // Lagu: upload, pilih dari galeri, atau URL (nilai awal bisa null)
      if ((value === null || typeof value === 'string') && /music|audio|song/i.test(key)) {
        return <MusicPickerField value={value} onChange={(url) => handleChange(key, url)} />
      }

      if (typeof value === 'boolean') {
        return (
          <label className="flex items-center gap-2 cursor-pointer mt-2">
            <input 
              type="checkbox" 
              checked={value} 
              onChange={e => handleChange(key, e.target.checked)}
              className="w-4 h-4 rounded border-input text-primary focus:ring-ring bg-background"
            />
            <span className="text-sm font-medium text-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
          </label>
        )
      }

      if (typeof value === 'number') {
        return (
          <input 
            type="number" 
            value={value} 
            onChange={e => handleChange(key, Number(e.target.value))}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        )
      }

      if (key.toLowerCase().includes('color')) {
        return (
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={value} 
              onChange={e => handleChange(key, e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border border-input bg-background"
            />
            <input 
              type="text" 
              value={value} 
              onChange={e => handleChange(key, e.target.value)}
              className="flex-1 px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )
      }

      if (key === 'align') {
        return (
          <select 
            value={value}
            onChange={e => handleChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
            <option value="justify">Justify</option>
          </select>
        )
      }

      // Preset gaya keluarga Premium (Premium 01–19, Luxury 01–16, TOP #1)
      if (key === 'preset' && type.endsWith('_premium')) {
        return (
          <select
            value={value}
            onChange={e => handleChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <optgroup label="Premium">
              {Object.values(PREMIUM_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Luxury & TOP">
              {Object.values(LUXURY_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tema Adat">
              {Object.values(ADAT_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tema Floral">
              {Object.values(FLORAL_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tema Minimalist">
              {Object.values(MINIMALIST_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tema Tanpa Foto">
              {Object.values(FACELESS_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tema Standar">
              {Object.values(STANDAR_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Watercolor & Elegant">
              {Object.values(WATERCOLOR_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Engagement & Anniversary">
              {Object.values(ENGAGEMENT_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Birthday, Khitanan, Aqiqah & Bridal Shower">
              {Object.values(EVENT_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
            <optgroup label="Acara Umum">
              {Object.values(ACARA_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </optgroup>
          </select>
        )
      }

      // Gallery layout (Nikahflix): baris poster atau grid
      if (key === 'layout' && type === 'gallery_nikahflix') {
        return (
          <select
            value={value}
            onChange={e => handleChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="row">Row (scroll horizontal)</option>
            <option value="grid">Grid</option>
          </select>
        )
      }

      // Special Date Picker for Countdown Target Date
      if (key === 'targetDate') {
        return (
          <input 
            type="datetime-local" 
            value={value} 
            onChange={e => handleChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        )
      }

      if (Array.isArray(value)) {
        // Special case for arrays of objects (like 'accounts' in GiftWidget)
        if (key === 'accounts') {
          return (
            <div className="space-y-4">
              {value.map((acc, idx) => (
                <div key={idx} className="relative p-3 border border-border rounded-lg bg-card space-y-2">
                  <div className="absolute top-2 right-2 z-10">
                    <button 
                      onClick={() => {
                        const newArr = [...value]
                        newArr.splice(idx, 1)
                        handleChange(key, newArr)
                      }}
                      className="p-1 text-destructive hover:text-destructive-foreground hover:bg-destructive/10 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <input 
                    type="text" 
                    value={acc.bankName} 
                    onChange={e => {
                      const newArr = [...value]
                      newArr[idx] = { ...newArr[idx], bankName: e.target.value }
                      handleChange(key, newArr)
                    }}
                    placeholder="Nama Bank (mis. BCA)"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <input 
                    type="text" 
                    value={acc.accountNumber} 
                    onChange={e => {
                      const newArr = [...value]
                      newArr[idx] = { ...newArr[idx], accountNumber: e.target.value }
                      handleChange(key, newArr)
                    }}
                    placeholder="Nomor Rekening"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono"
                  />
                  <input 
                    type="text" 
                    value={acc.accountName} 
                    onChange={e => {
                      const newArr = [...value]
                      newArr[idx] = { ...newArr[idx], accountName: e.target.value }
                      handleChange(key, newArr)
                    }}
                    placeholder="Atas Nama"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              ))}
              <button 
                onClick={() => handleChange(key, [...value, { bankName: '', accountNumber: '', accountName: '' }])}
                className="w-full py-2 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/50 text-sm font-medium transition-colors"
              >
                + Tambah Akun Bank
              </button>
            </div>
          )
        }

        // Special case for love story episodes (Nikahflix)
        if (key === 'episodes') {
          const updateEpisode = (idx: number, field: string, fieldValue: string) => {
            const newArr = [...value]
            newArr[idx] = { ...newArr[idx], [field]: fieldValue }
            handleChange(key, newArr)
          }
          return (
            <div className="space-y-4">
              {value.map((ep, idx) => (
                <div key={idx} className="relative p-3 border border-border rounded-lg bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">Episode {idx + 1}</span>
                    <button
                      onClick={() => {
                        const newArr = [...value]
                        newArr.splice(idx, 1)
                        handleChange(key, newArr)
                      }}
                      className="p-1 text-destructive hover:text-destructive-foreground hover:bg-destructive/10 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ep.title ?? ''}
                    onChange={e => updateEpisode(idx, 'title', e.target.value)}
                    placeholder="Judul episode"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <input
                    type="text"
                    value={ep.date ?? ''}
                    onChange={e => updateEpisode(idx, 'date', e.target.value)}
                    placeholder="Tanggal / tahun (opsional)"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <textarea
                    value={ep.description ?? ''}
                    onChange={e => updateEpisode(idx, 'description', e.target.value)}
                    placeholder="Cerita singkat"
                    className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[60px]"
                  />
                  <ImagePickerField
                    value={ep.imageUrl ?? ''}
                    onChange={(url) => updateEpisode(idx, 'imageUrl', url)}
                  />
                </div>
              ))}
              <button
                onClick={() => handleChange(key, [...value, { title: '', date: '', description: '', imageUrl: '' }])}
                className="w-full py-2 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/50 text-sm font-medium transition-colors"
              >
                + Tambah Episode
              </button>
            </div>
          )
        }

        if (key.toLowerCase().includes('image') || key.toLowerCase().includes('photo')) {
          return (
            <div className="space-y-4">
              {value.map((imgUrl, idx) => (
                <div key={idx} className="relative p-2 border border-border rounded-lg bg-card">
                  <div className="absolute -top-2 -right-2 z-10">
                    <button 
                      onClick={() => {
                        const newArr = [...value]
                        newArr.splice(idx, 1)
                        handleChange(key, newArr)
                      }}
                      className="p-1 bg-destructive/10 text-destructive rounded-full hover:bg-destructive/20"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <ImagePickerField 
                    value={imgUrl} 
                    onChange={(newUrl) => {
                      const newArr = [...value]
                      newArr[idx] = newUrl
                      handleChange(key, newArr)
                    }} 
                  />
                </div>
              ))}
              <button 
                onClick={() => handleChange(key, [...value, 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=400&auto=format&fit=crop'])}
                className="w-full py-2 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/50 text-sm font-medium transition-colors"
              >
                + Tambah Foto
              </button>
            </div>
          )
        }

        return (
          <textarea 
            value={value.join('\n')} 
            onChange={e => handleChange(key, e.target.value.split('\n').filter(s => s.trim() !== ''))}
            className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[100px]"
            placeholder="Pisahkan dengan baris baru (Enter)..."
          />
        )
      }

      // Check for image/photo key for single string
      if (typeof value === 'string' && (key.toLowerCase().includes('image') || key.toLowerCase().includes('photo'))) {
        return (
          <ImagePickerField 
            value={value} 
            onChange={(url) => handleChange(key, url)} 
          />
        )
      }

      return (
        <textarea 
          value={value} 
          onChange={e => handleChange(key, e.target.value)}
          className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[60px]"
        />
      )
    }

    return (
      <TextStyleScope key={id} section={activeSection} scope={textScope}>
      <div>
        <div className="p-4 border-b border-border flex items-center justify-between shrink-0 bg-muted/50">
          <div>
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Properties</h2>
            <p className="text-xs text-muted-foreground mt-0.5 capitalize">{type} Widget</p>
          </div>
          <button 
            onClick={() => onDelete(id)}
            className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
            title="Delete Widget"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {Object.entries(props).filter(([key]) => key !== 'textStyles').map(([key, value]) => (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-muted-foreground capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <FieldStyleButton field={key} label={key} />
              </div>
              <FieldStylePanel field={key} />
              {renderField(key, value)}
            </div>
          ))}
          <OtherTexts />
        </div>
      </div>
      </TextStyleScope>
    )
  }

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col shrink-0 h-full">
      {/* Tabs */}
      <div className="flex items-center p-2 border-b border-border shrink-0">
        <button
          onClick={() => setTab('layers')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
            tab === 'layers' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          }`}
        >
          <Layers className="w-4 h-4" />
          Layers
        </button>
        <button
          onClick={() => setTab('properties')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
            tab === 'properties' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          }`}
        >
          <Settings2 className="w-4 h-4" />
          Properties
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {tab === 'layers' ? renderLayers() : renderProperties()}
      </div>
    </div>
  )
}
