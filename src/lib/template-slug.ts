/**
 * Slug template untuk alamat pratinjau: /preview/<slug>
 * Contoh: "Premium 01" → "premium-01", "TOP #1" → "top-1".
 */
export function templateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const templatePreviewPath = (name: string) => `/preview/${templateSlug(name)}`
