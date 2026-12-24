import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingOptions } from '@/application/queries/wedding.queries'
import { CreateGuestForm } from './CreateGuestForm'

export default async function NewGuestPage({ searchParams }: { searchParams: Promise<{ weddingId?: string }> }) {
  const { weddingId } = await searchParams
  const ctx = await requireReseller()
  const weddings = await getWeddingOptions(weddingScope(ctx))

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tambah Tamu</h1>
        <p className="text-sm text-slate-500 mt-1">Masukkan satu atau banyak nama sekaligus. Setiap tamu mendapat tautan dengan namanya sendiri.</p>
      </div>
      <CreateGuestForm initialWeddingId={weddings.find((w) => w.id === weddingId)?.id ?? (weddings.length === 1 ? weddings[0].id : '')} weddings={weddings} />
    </div>
  )
}
