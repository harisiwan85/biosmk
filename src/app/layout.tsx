import type { Metadata } from "next";
import "./globals.css";

// Template ini dipakai halaman admin ("Admin · Biolink"). Halaman publik
// menimpanya lewat generateMetadata() memakai title.absolute, sehingga judul
// browser mengikuti nama profil yang diisi di admin.
export const metadata: Metadata = {
  title: {
    default: "Biolink",
    template: "%s · Biolink",
  },
  description: "Kumpulan tautan penting dalam satu halaman.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
