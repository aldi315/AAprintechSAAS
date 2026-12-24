/** Alamat lama form pemesanan toko; tautan yang sudah dibagikan reseller tetap jalan. */
import { permanentRedirect } from 'next/navigation'

export default async function OldStoreOrderPage({ params, searchParams }: {
  params: Promise<{ store: string }>
  searchParams: Promise<{ template?: string | string[] }>
}) {
  const [{ store }, { template }] = await Promise.all([params, searchParams])
  permanentRedirect(`/${encodeURIComponent(store)}/form${typeof template === 'string' ? `?template=${encodeURIComponent(template)}` : ''}`)
}
