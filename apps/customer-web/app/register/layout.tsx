import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daftar Akun Customer | Pajara Studio",
  description: "Buat akun pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function RegisterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
