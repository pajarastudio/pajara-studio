import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password | Pajara Studio",
  description: "Atur ulang password akun pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function ResetPasswordLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
