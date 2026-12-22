import { getAllWeddings, getAllResellers, getAllTemplates, getPendingTransfers } from '@/application/queries/admin.queries'
import { WeddingsView } from './_components/WeddingsView'

export default async function AdminWeddingsPage({ searchParams }: { searchParams: Promise<{ pay?: string }> }) {
  const [{ pay }, weddings, resellers, templates, pendingTransfers] = await Promise.all([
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
    />
  )
}
