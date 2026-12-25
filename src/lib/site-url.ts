/** Alamat situs tanpa garis miring di akhir, mis. https://undangan.aaprintech.com */
export const siteUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

/** Nama domain untuk ditampilkan, mis. undangan.aaprintech.com */
export const siteHost = () => process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'undangan.aaprintech.com'
