'use client'
/**
 * Homepage Katalog reseller — desain dipilih reseller di menu Pengaturan.
 * Semua desain memakai nama, logo, dan warna milik reseller.
 */
import type { StoreLayout } from '@/lib/reseller-store'
import type { CatalogProps } from './layouts/shared'
import { Klasik } from './layouts/Klasik'
import { Elegan } from './layouts/Elegan'
import { Modern } from './layouts/Modern'
import { Minimalis } from './layouts/Minimalis'

const LAYOUTS = { klasik: Klasik, elegan: Elegan, modern: Modern, minimalis: Minimalis } satisfies Record<
  StoreLayout,
  (p: CatalogProps) => React.ReactNode
>

export function StoreCatalog({ layout, ...props }: CatalogProps & { layout: StoreLayout }) {
  const Layout = LAYOUTS[layout] ?? Klasik
  return <Layout {...props} />
}
