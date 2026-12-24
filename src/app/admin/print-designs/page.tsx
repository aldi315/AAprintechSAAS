import { getAllPrintDesigns } from '@/application/queries/print-design.queries'
import { PrintDesignsView } from './_components/PrintDesignsView'

export default async function AdminPrintDesignsPage() {
  return <PrintDesignsView designs={await getAllPrintDesigns()} />
}
