import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Layanan Berlangganan",
  description: "Kelola paket dan layanan berlangganan Pajara Studio.",
  alternates: {
    canonical: null,
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function SubscriptionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
