'use client'

import { useMemo, useState } from 'react'
import { Plus, Edit2, Trash2, Layers, Tag, Search, X, BadgeDollarSign } from 'lucide-react'
import { TemplateCard } from './TemplateCard'
import { TemplateModal } from './TemplateModal'
import { CategoryModal } from '../categories/_components/CategoryModal'
import { createTemplate, updateTemplate, deleteTemplate, bulkUpdateTemplatePrices } from '@/application/actions/template.actions'
import { BulkPriceDialog } from './BulkPriceDialog'
import { Checkbox } from "@/components/ui/checkbox"
import { useRouter } from 'next/navigation'
import { createCategory, updateCategory, deleteCategory } from '@/application/actions/category.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { FilterSelect, naturalCompare } from '@/presentation/backoffice/FilterSelect'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'name-asc', label: 'Nama A–Z' },
  { value: 'name-desc', label: 'Nama Z–A' },
  { value: 'price-asc', label: 'Harga termurah' },
  { value: 'price-desc', label: 'Harga termahal' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua status' },
  { value: 'active', label: 'Aktif' },
  { value: 'disabled', label: 'Nonaktif' },
]

const PRICE_OPTIONS = [
  { value: 'all', label: 'Semua harga' },
  { value: 'free', label: 'Gratis' },
  { value: 'paid', label: 'Berbayar' },
]

interface TemplatesViewProps {
  templates: any[]
  categories: any[]
}

export function TemplatesView({ templates, categories: initialCategories }: TemplatesViewProps) {
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<any | null>(null)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any | null>(null)
  const { showAlert } = useAlert()
  const router = useRouter()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [priceDialogOpen, setPriceDialogOpen] = useState(false)

  // ---- Filter & Sort ----
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'Semua kategori' },
      ...initialCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [initialCategories]
  )

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = templates.filter((t) => {
      if (q && !t.name.toLowerCase().includes(q) && !(t.category?.name ?? '').toLowerCase().includes(q)) return false
      if (categoryFilter !== 'all' && t.categoryId !== categoryFilter) return false
      if (statusFilter === 'active' && !t.active) return false
      if (statusFilter === 'disabled' && t.active) return false
      if (priceFilter === 'free' && t.price > 0) return false
      if (priceFilter === 'paid' && t.price <= 0) return false
      return true
    })
    const time = (t: any) => new Date(t.createdAt).getTime()
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'oldest': return time(a) - time(b)
        case 'name-asc': return naturalCompare(a.name, b.name)
        case 'name-desc': return naturalCompare(b.name, a.name)
        case 'price-asc': return a.price - b.price || naturalCompare(a.name, b.name)
        case 'price-desc': return b.price - a.price || naturalCompare(a.name, b.name)
        default: return time(b) - time(a)
      }
    })
  }, [templates, search, categoryFilter, statusFilter, priceFilter, sort])

  // Pilihan hanya berlaku untuk template yang sedang tampil (sesuai filter)
  const selectedVisible = filteredTemplates.filter((t) => selected.has(t.id))
  const allVisibleSelected = filteredTemplates.length > 0 && selectedVisible.length === filteredTemplates.length
  const toggleOne = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const toggleAllVisible = (on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      filteredTemplates.forEach((t) => (on ? next.add(t.id) : next.delete(t.id)))
      return next
    })

  const saveBulkPrices = async (prices: { price?: number; resellerPrice?: number }) => {
    const res = await bulkUpdateTemplatePrices(selectedVisible.map((t) => t.id), prices)
    if (!res.success) return res.error ?? 'Harga gagal disimpan.'
    setPriceDialogOpen(false)
    setSelected(new Set())
    showAlert('Berhasil', `Harga ${res.count} template diperbarui`, 'success')
    router.refresh()
    return null
  }

  const hasFilter = search !== '' || categoryFilter !== 'all' || statusFilter !== 'all' || priceFilter !== 'all'
  const resetFilters = () => {
    setSearch('')
    setCategoryFilter('all')
    setStatusFilter('all')
    setPriceFilter('all')
  }

  // ---- Template Handlers ----
  const handleOpenCreateTemplate = () => {
    setEditingTemplate(null)
    setIsTemplateModalOpen(true)
  }

  const handleOpenEditTemplate = (template: any) => {
    setEditingTemplate(template)
    setIsTemplateModalOpen(true)
  }

  const handleDeleteTemplate = (id: string, name: string) => {
    showAlert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus template "${name}"?`,
      'confirm',
      async () => {
        const result = await deleteTemplate(id)
        if (!result.success) {
          showAlert('Gagal', result.error || 'Terjadi kesalahan.', 'error')
        }
      }
    )
  }

  const handleSaveTemplate = async (data: any) => {
    if (editingTemplate) {
      const result = await updateTemplate(editingTemplate.id, data)
      if (!result.success) {
        showAlert('Gagal', result.error || 'Gagal mengubah template', 'error')
        throw new Error(result.error)
      }
    } else {
      const result = await createTemplate(data)
      if (!result.success) {
        showAlert('Gagal', result.error || 'Gagal membuat template', 'error')
        throw new Error(result.error)
      }
    }
  }

  // ---- Category Handlers ----
  const handleOpenCreateCategory = () => {
    setEditingCategory(null)
    setIsCategoryModalOpen(true)
  }

  const handleOpenEditCategory = (cat: any) => {
    setEditingCategory(cat)
    setIsCategoryModalOpen(true)
  }

  const handleDeleteCategory = (id: string, name: string) => {
    showAlert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus kategori "${name}"? Kategori yang memiliki template tidak dapat dihapus.`,
      'confirm',
      async () => {
        const result = await deleteCategory(id)
        if (!result.success) {
          showAlert('Gagal', result.error || 'Terjadi kesalahan', 'error')
        }
      }
    )
  }

  const handleSaveCategory = async (data: any) => {
    if (editingCategory) {
      const result = await updateCategory(editingCategory.id, data.name, data.slug)
      if (!result.success) {
        showAlert('Gagal', result.error || 'Terjadi kesalahan', 'error')
        throw new Error(result.error)
      }
    } else {
      const result = await createCategory(data.name, data.slug)
      if (!result.success) {
        showAlert('Gagal', result.error || 'Terjadi kesalahan', 'error')
        throw new Error(result.error)
      }
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Template Monitoring</h1>
        <p className="text-sm text-muted-foreground mt-1">Kelola master template dan kategori sistem undangan.</p>
      </div>

      <Tabs defaultValue="templates">
        <TabsList className="mb-2">
          <TabsTrigger value="templates" className="gap-2">
            <Layers className="w-4 h-4" />
            Template
            <Badge variant="secondary" className="ml-1 text-xs">{templates.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="categories" className="gap-2">
            <Tag className="w-4 h-4" />
            Kategori
            <Badge variant="secondary" className="ml-1 text-xs">{initialCategories.length}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* ---- TEMPLATES TAB ---- */}
        <TabsContent value="templates">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center">
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari nama template atau kategori..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
                <FilterSelect label="Kategori" value={categoryFilter} onChange={setCategoryFilter} options={categoryOptions} />
                <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={STATUS_OPTIONS} className="sm:w-36" />
                <FilterSelect label="Harga" value={priceFilter} onChange={setPriceFilter} options={PRICE_OPTIONS} className="sm:w-36" />
                <FilterSelect label="Urutkan" value={sort} onChange={setSort} options={SORT_OPTIONS} />
              </div>
              <Button onClick={handleOpenCreateTemplate} className="shrink-0">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Template
              </Button>
            </div>

            {templates.length > 0 && (
              <div className="-mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-foreground">
                  <Checkbox
                    checked={allVisibleSelected}
                    indeterminate={selectedVisible.length > 0 && !allVisibleSelected}
                    onCheckedChange={(on) => toggleAllVisible(Boolean(on))}
                    disabled={filteredTemplates.length === 0}
                  />
                  Pilih semua
                </label>
                <span>
                  Menampilkan <span className="font-semibold text-foreground">{filteredTemplates.length}</span> dari {templates.length} template
                </span>
                {hasFilter && (
                  <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                    <X className="w-3.5 h-3.5" />
                    Reset filter
                  </button>
                )}
              </div>
            )}

            {selectedVisible.length > 0 && (
              <div className="sticky top-16 z-10 -mt-2 flex flex-wrap items-center gap-3 rounded-md border border-primary/30 bg-card px-4 py-2.5 text-sm shadow-sm">
                <span className="font-semibold text-foreground">{selectedVisible.length} template dipilih</span>
                <Button size="sm" onClick={() => setPriceDialogOpen(true)}>
                  <BadgeDollarSign className="w-4 h-4 mr-1.5" />
                  Edit harga
                </Button>
                <button type="button" onClick={() => setSelected(new Set())} className="font-medium text-muted-foreground hover:text-foreground hover:underline">
                  Batal pilih
                </button>
              </div>
            )}

            {templates.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-sm">
                <Layers className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground">Belum ada template. Silakan tambahkan template baru.</p>
                <Button onClick={handleOpenCreateTemplate} variant="outline" className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Template
                </Button>
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-sm">
                <Search className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground">Tidak ada template yang cocok dengan filter.</p>
                <Button onClick={resetFilters} variant="outline" className="mt-4">
                  Reset filter
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredTemplates.map((tpl) => (
                  <TemplateCard
                    key={tpl.id}
                    template={tpl}
                    onEdit={() => handleOpenEditTemplate(tpl)}
                    onDelete={() => handleDeleteTemplate(tpl.id, tpl.name)}
                    selected={selected.has(tpl.id)}
                    onSelect={(on) => toggleOne(tpl.id, on)}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ---- CATEGORIES TAB ---- */}
        <TabsContent value="categories">
          <div className="flex flex-col gap-6">
            <div className="flex justify-end">
              <Button onClick={handleOpenCreateCategory}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Kategori
              </Button>
            </div>

            <div className="rounded-md border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Kategori</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead className="text-center">Jumlah Template</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initialCategories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell className="text-muted-foreground font-mono text-sm">{cat.slug}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">
                          {cat._count?.templates || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEditCategory(cat)}
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {initialCategories.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        Belum ada kategori template.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      {priceDialogOpen && (
        <BulkPriceDialog count={selectedVisible.length} onClose={() => setPriceDialogOpen(false)} onSave={saveBulkPrices} />
      )}

      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSave={handleSaveTemplate}
        initialData={editingTemplate}
        categories={initialCategories}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
        initialData={editingCategory}
      />
    </div>
  )
}
