import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // FAB "tambah item" ada di kanan bawah, jadi indikator dev ditaruh di kiri
  // agar tidak menutupi tombol tersebut.
  devIndicators: { position: "bottom-left" },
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
