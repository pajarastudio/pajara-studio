import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Akun Pelanggan | Pajara Studio",
  description: "Kelola informasi akun pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
