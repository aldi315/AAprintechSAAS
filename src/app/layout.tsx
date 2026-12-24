import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Dipakai lewat --font-sans di globals.css (font yang sama dengan landing page)
const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const fontSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

import { AlertProvider } from "@/presentation/components/ui/AlertProvider";
import { ThemeProvider } from "@/components/theme-provider";
import { BrandingProvider } from "@/presentation/components/BrandingProvider";
import { getBranding } from "@/lib/branding";

// Favicon bisa diganti Super Admin di /admin/settings
export async function generateMetadata(): Promise<Metadata> {
  const { faviconUrl } = await getBranding();
  return {
    title: "AA Printech",
    description: "Undangan pernikahan digital dengan RSVP dan galeri foto. Bisa ditambah buku tamu QR.",
    icons: { icon: faviconUrl },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const branding = await getBranding();

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <BrandingProvider value={branding}>
            <AlertProvider>
              {children}
            </AlertProvider>
          </BrandingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
