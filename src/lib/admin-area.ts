/** Pilihan Super Admin di header: tampilan Admin (/admin) atau Toko (/dashboard). Aman dipakai di client. */
export type AdminArea = 'admin' | 'toko'

/** Terisi 'toko' selama Super Admin memilih Toko; tanpa ini /dashboard dialihkan ke /admin */
export const AREA_COOKIE = 'aap-area'
