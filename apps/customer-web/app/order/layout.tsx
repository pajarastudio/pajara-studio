import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pemesanan Desain | Pajara Studio",
  description: "Kelola permintaan layanan desain Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function OrderLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
