/**
 * APPLICATION LAYER — Query katalog template publik (tanpa login)
 */
import { prisma } from '@/lib/prisma'

export type PublicTemplate = {
  id: string
  name: string
  price: number
  previewImage: string | null
  category: string
  colors: {
    background: string
    primary: string
    text: string
  }
}

type ThemeConfig = {
  theme?: {
    primaryColor?: string
    backgroundColor?: string
    textColor?: string
  }
}

export async function getPublicTemplates(): Promise<PublicTemplate[]> {
  const templates = await (prisma as any).template.findMany({
    where: { active: true },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      price: true,
      previewImage: true,
      themeConfig: true,
      category: { select: { name: true } },
    },
  })

  return templates.map((t: any) => {
    const theme = (t.themeConfig as ThemeConfig | null)?.theme ?? {}
    return {
      id: t.id,
      name: t.name,
      price: t.price,
      previewImage: t.previewImage,
      category: t.category?.name ?? 'Lainnya',
      colors: {
        background: theme.backgroundColor ?? '#FFF7DB',
        primary: theme.primaryColor ?? '#B8860B',
        text: theme.textColor ?? '#3A2508',
      },
    }
  })
}
