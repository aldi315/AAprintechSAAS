import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { requireSuperAdmin } from '@/lib/session'
import { OrdersView, type OrderSearchParams } from '@/presentation/backoffice/orders/OrdersView'
import { createFromOrderAction, deleteOrderAction } from './_actions/order.actions'

export default async function AdminOrdersPage({ searchParams }: { searchParams: OrderSearchParams }) {
  await requireSuperAdmin()
  return (
    <OrdersView
      owner={null}
      path="/admin/orders"
      searchParams={searchParams}
      create={createFromOrderAction}
      remove={deleteOrderAction}
      action={<Button variant="outline" render={<a href="/form" target="_blank" rel="noopener noreferrer" />} nativeButton={false}><ExternalLink /> Buka form</Button>}
    />
  )
}
