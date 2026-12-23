/** Alamat situs tanpa garis miring di akhir, mis. https://saas.aaprintech.com */
export const siteUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
