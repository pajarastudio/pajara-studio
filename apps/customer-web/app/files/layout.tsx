import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File Pelanggan | Pajara Studio",
  description: "Akses dan kelola file desain pelanggan Pajara Studio.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function FilesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
