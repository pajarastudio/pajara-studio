import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lupa Password | Pajara Studio",
  description: "Pulihkan akses akun pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function ForgotPasswordLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
