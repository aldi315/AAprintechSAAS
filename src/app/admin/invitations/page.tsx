import { getAllWeddings, getAllResellers, getAllTemplates, getPendingTransfers } from '@/application/queries/admin.queries'
import { WeddingsView } from './_components/WeddingsView'

export default async function AdminWeddingsPage({ searchParams }: { searchParams: Promise<{ pay?: string; q?: string }> }) {
  const [{ pay, q }, weddings, resellers, templates, pendingTransfers] = await Promise.all([
    searchParams,
    getAllWeddings(),
    getAllResellers(),
    getAllTemplates(),
    getPendingTransfers(),
  ])

  return (
    <WeddingsView
      weddings={weddings}
      resellers={resellers}
      templates={templates}
      pendingTransfers={pendingTransfers}
      initialPayment={pay === 'proof' ? 'proof' : 'all'}
      initialSearch={typeof q === 'string' ? q : ''}
    />
  )
}
