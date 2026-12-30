import type { NextConfig } from "next";

// Hiasan, foto contoh & lagu bawaan template disimpan di Garage, disajikan lewat /katalog
const KATALOG_URL = "https://bucket.nextgeneration.id/undangan-aaprintech/katalog";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [{ source: "/katalog/:path*", destination: `${KATALOG_URL}/:path*` }];
  },
  reactCompiler: true,
  // Dev only: izinkan membuka dev server dari HP lewat Tailscale / Wi-Fi lokal
  allowedDevOrigins: ['100.97.181.122', '192.168.0.105'],
  experimental: {
    // Upload lagu (maks 15MB) lewat server action. Proxy ikut menyangga body,
    // jadi batasnya harus sama agar file tidak terpotong diam-diam.
    serverActions: {
      bodySizeLimit: "16mb",
    },
    proxyClientMaxBodySize: "16mb",
  },
  // Font untuk PDF dibaca saat berjalan, jadi harus ikut ke hasil build
  outputFileTracingIncludes: {
    "/dashboard/rsvp/export": ["src/assets/fonts/*.ttf"],
  },
  images: {
    remotePatterns: [
      // Demo & development — Unsplash
      { protocol: 'https', hostname: 'images.unsplash.com' },
      // Future: Cloudinary, S3, Vercel Blob
      { protocol: 'https', hostname: '**.cloudinary.com' },
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: '**.vercel-storage.com' },
      { protocol: 'https', hostname: '**.public.blob.vercel-storage.com' },
      // Local uploads served by Caddy on the VPS
      { protocol: 'https', hostname: 'files.nextgeneration.id' },
      { protocol: 'https', hostname: 'bucket.nextgeneration.id' },
      // Supabase
      { protocol: 'https', hostname: 'ztjepxsuiwuxdktpdzmm.supabase.co' },
    ],
  },
};

export default nextConfig;
