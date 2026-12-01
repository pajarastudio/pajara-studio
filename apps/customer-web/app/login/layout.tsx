import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login Customer | Pajara Studio",
  description: "Masuk ke akun pelanggan Pajara Studio.",
  alternates: {
    canonical: "/login",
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

export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
