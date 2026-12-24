import { STORY_FILTERS, type FilterSlug } from '@/lib/story-filters'

export function DesignPicker({ value, onChange, disabled }: { value: FilterSlug; onChange: (slug: FilterSlug) => void; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="text-sm font-medium">Desain</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {STORY_FILTERS.map((f) => (
          <label key={f.slug} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 py-1.5 text-center text-sm transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary/15 has-checked:font-semibold has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <input type="radio" name="design" value={f.slug} checked={value === f.slug} onChange={() => onChange(f.slug)} className="sr-only" />{f.name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
