/**
 * SHARED LIB — Fitur tambahan berbayar per undangan (aman dipakai di client & server).
 * Tagihan undangan = harga template (Wedding.price) + fitur yang dipilih; masing-masing punya tanggal lunas sendiri,
 * jadi fitur bisa ditambah setelah undangannya lunas atau terbit.
 */
export const FEATURES = [
  { key: 'qr', name: 'QR Check-in', description: 'Setiap tamu mendapat QR di undangannya. Petugas memindainya di pintu masuk, buku tamu terisi sendiri.' },
  { key: 'selfie', name: 'Filter Selfie', description: 'Tamu berfoto dengan bingkai bertuliskan nama dan tanggal acara Anda, lalu membagikannya ke Instagram Story.' },
] as const

export type FeatureKey = (typeof FEATURES)[number]['key']
export type FeaturePrices = Record<FeatureKey, number>
export const FEATURE_KEYS = FEATURES.map((f) => f.key) as [FeatureKey, ...FeatureKey[]]
export const featureName = (key: string) => FEATURES.find((f) => f.key === key)?.name ?? key

export interface ChosenFeature { feature: string; price: number; paidAt: Date | string | null }

/** Bagian reseller dari harga satu fitur, dibulatkan ke bawah */
export const featureShare = (price: number, percent: number) => Math.floor((price * percent) / 100)

export const featureShares = ({ prices, percent }: { prices: FeaturePrices; percent: number }) =>
  Object.fromEntries(FEATURE_KEYS.map((key) => [key, featureShare(prices[key], percent)])) as FeaturePrices

/** Komisi reseller dari satu undangan: seluruhnya, dan yang sudah lunas sehingga masuk saldo */
export function commissionOf(w: { commission: number; paidAt: Date | string | null; features: (ChosenFeature & { resellerPercent: number })[] }) {
  const base = Math.max(0, w.commission)
  const share = (list: typeof w.features) => list.reduce((sum, f) => sum + featureShare(f.price, f.resellerPercent), 0)
  return { total: base + share(w.features), settled: (w.paidAt ? base : 0) + share(w.features.filter((f) => f.paidAt)) }
}

/** Keterangan di samping nominal komisi */
export const commissionLabel = ({ total, settled }: { total: number; settled: number }) =>
  settled >= total ? 'Komisi Anda, sudah masuk saldo'
    : settled > 0 ? `Komisi Anda, ${formatPrice(settled)} sudah masuk saldo`
      : 'Komisi Anda, masuk saldo setelah lunas'

/** Fitur sudah lunas, jadi boleh dipakai */
export const hasFeature = (features: ChosenFeature[], key: FeatureKey) => features.some((f) => f.feature === key && f.paidAt)

/** Isi satu pembayaran, disimpan di Payment.payload supaya yang dilunasi tepat yang ditagih */
export type BillItems = { base: number; features: Record<string, number> }
export type Bill = BillItems & { due: number }

/** Yang masih harus dibayar */
export function billOf(wedding: { price: number; paidAt: Date | string | null; features: ChosenFeature[] }): Bill {
  const base = wedding.paidAt ? 0 : Math.max(0, wedding.price)
  const unpaid = wedding.features.filter((f) => !f.paidAt)
  return { base, features: Object.fromEntries(unpaid.map((f) => [f.feature, f.price])), due: base + unpaid.reduce((sum, f) => sum + f.price, 0) }
}

export const formatPrice = (price: number) => (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis')
