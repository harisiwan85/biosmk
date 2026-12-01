import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Indikator dev default ada di kiri bawah, bertabrakan dengan tombol FAB.
  devIndicators: { position: "bottom-right" },
  experimental: {
    serverActions: {
      // Upload gambar dibatasi 4 MB di sisi aplikasi. Beri ruang untuk
      // overhead multipart/form-data.
      bodySizeLimit: "5mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
