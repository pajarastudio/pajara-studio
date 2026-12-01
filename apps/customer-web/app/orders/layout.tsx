import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daftar Pesanan | Pajara Studio",
  description: "Pantau dan kelola pesanan desain pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function OrdersLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
