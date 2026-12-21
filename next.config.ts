import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  // Dev only: izinkan membuka dev server dari HP lewat Tailscale / Wi-Fi lokal
  allowedDevOrigins: ['100.97.181.122', '192.168.0.105'],
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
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
      // Supabase
      { protocol: 'https', hostname: 'ztjepxsuiwuxdktpdzmm.supabase.co' },
    ],
  },
};

export default nextConfig;
