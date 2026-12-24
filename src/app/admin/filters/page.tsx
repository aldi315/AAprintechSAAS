import { getFilterOrders } from '@/application/queries/filter-order.queries'
import { siteUrl } from '@/lib/site-url'
import { FilterOrdersView } from './_components/FilterOrdersView'

export default async function AdminFiltersPage() {
  return <FilterOrdersView orders={await getFilterOrders()} baseUrl={siteUrl()} />
}
