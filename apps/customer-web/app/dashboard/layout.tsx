import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Pelanggan | Pajara Studio",
  description: "Lihat ringkasan aktivitas dan pesanan akun Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
