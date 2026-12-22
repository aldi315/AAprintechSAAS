import React, { useState } from 'react'
import { Upload, Library, Loader2, Music, X } from 'lucide-react'
import { uploadAudio } from '@/application/actions/upload.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { AUDIO_ACCEPT } from '@/lib/media-accept'
import { MediaLibraryModal } from '../../../_components/MediaLibraryModal'

interface MusicPickerFieldProps {
  value: string | null
  onChange: (url: string) => void
}

/** Kolom lagu: upload file, pilih dari galeri, atau tempel URL */
export function MusicPickerField({ value, onChange }: MusicPickerFieldProps) {
  const { showAlert } = useAlert()
  const [uploading, setUploading] = useState(false)
  const [isLibOpen, setIsLibOpen] = useState(false)
  const url = value ?? ''

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await uploadAudio(formData)
      if (res.success && res.url) onChange(res.url)
      else showAlert('Upload Gagal', res.error || 'Terjadi kesalahan.', 'error')
    } catch (error) {
      console.error(error)
      showAlert('Upload Gagal', 'Terjadi kesalahan sistem. Pastikan ukuran lagu maksimal 15MB.', 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-2 mt-2">
      {/* Pratinjau */}
      <div className="rounded-lg border border-border bg-muted/40 p-3">
        {url ? (
          <>
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Music className="w-4 h-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate">{url.split('/').pop()}</span>
              <button type="button" onClick={() => onChange('')} title="Hapus lagu" className="rounded p-0.5 hover:bg-muted">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <audio key={url} controls preload="none" src={url} className="h-8 w-full" />
          </>
        ) : (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Music className="w-4 h-4" /> Belum ada lagu
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className={`w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer text-sm font-medium transition-colors border border-indigo-100 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Mengunggah...' : 'Upload Lagu'}
          <input type="file" accept={AUDIO_ACCEPT} onChange={handleFileChange} className="hidden" disabled={uploading} />
        </label>
        <button
          type="button"
          onClick={() => setIsLibOpen(true)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer text-sm font-medium transition-colors border border-slate-200"
        >
          <Library className="w-4 h-4" />
          Pilih dari Galeri
        </button>
        <p className="text-[11px] text-muted-foreground">MP3, M4A, OGG, atau WAV, maks 15MB. Atau tempel URL lagu:</p>
        <input
          type="url"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…/lagu.mp3"
          className="w-full px-3 py-2 border border-input bg-background rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <MediaLibraryModal
        kind="audio"
        isOpen={isLibOpen}
        onClose={() => setIsLibOpen(false)}
        onSelect={(picked) => {
          onChange(picked)
          setIsLibOpen(false)
        }}
      />
    </div>
  )
}
