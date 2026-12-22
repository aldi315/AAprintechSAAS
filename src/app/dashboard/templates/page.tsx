import { requireReseller } from '@/lib/reseller-guard'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { TemplateGallery } from './TemplateGallery'

export default async function TemplatesPage() {
  const ctx = await requireReseller()
  const templates = await getTemplateOptions(ctx.resellerId, ctx)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Template Galeri</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {templates.length} desain tema undangan. Lihat contohnya, lalu pakai untuk undangan baru.
        </p>
      </div>
      <TemplateGallery
        templates={templates.map((t: any) => ({
          id: t.id,
          name: t.name,
          price: t.price ?? 0,
          previewImage: t.previewImage ?? null,
          category: t.category?.name ?? 'Lainnya',
        }))}
      />
    </div>
  )
}
