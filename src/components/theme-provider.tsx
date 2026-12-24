"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

// Skrip tema hanya perlu berjalan dari HTML server. Saat digambar ulang di browser ia diberi tipe data,
// supaya React tidak memperingatkan "Encountered a script tag".
const SCRIPT_PROPS = typeof window === 'undefined' ? undefined : { type: 'application/json' }

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider scriptProps={SCRIPT_PROPS} {...props}>{children}</NextThemesProvider>
}
