import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pembayaran Pelanggan | Pajara Studio",
  description: "Kelola pembayaran pesanan dan layanan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function PaymentsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
