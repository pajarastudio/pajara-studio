
import "./globals.css";
import type { Metadata } from "next";
import Script from "next/script";
import CustomerNavigation from "./components/CustomerNavigation";
import GlobalCustomerLoading from "./components/GlobalCustomerLoading";

const siteUrl = "https://pajara-customer.pajarastd.workers.dev";

const logo =
  "/755809946_17926162029385149_3739923509439876817_n.jpg";

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Pajara Studio",
  alternateName: "Pajara Customer",
  url: `${siteUrl}/`,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Portal Pelanggan Pajara Studio | Pesan dan Kelola Desain",
    template: "%s — Pajara Studio",
  },

  description:
    "Portal pelanggan resmi Pajara Studio. Pesan layanan desain, pantau perkembangan pesanan, kelola pembayaran, ajukan revisi, dan akses file desain final dalam satu tempat.",

  applicationName: "Pajara Studio",
  creator: "Pajara Studio",
  publisher: "Pajara Studio",

  verification: {
    google: "bf5igmY7oAVkRVqJ0qISDIzdQidiyKJWV3qoK739u90",
  },

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Pajara Studio",
    title: "Portal Pelanggan Pajara Studio",
    description:
      "Mulai perjalanan desain bersama Pajara Studio. Pesan layanan, pantau pesanan, dan kelola kebutuhan desain melalui portal pelanggan resmi.",
    images: [
      {
        url: logo,
        width: 1200,
        height: 1200,
        alt: "Logo Pajara Studio",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Portal Pelanggan Pajara Studio",
    description:
      "Pesan dan kelola kebutuhan desain bersama Pajara Studio.",
    images: [logo],
  },

  icons: {
    icon: [
      {
        url: logo,
        type: "image/jpeg",
      },
    ],
    apple: [
      {
        url: logo,
        type: "image/jpeg",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <Script
          id="pajara-customer-schema"
          type="application/ld+json"
          strategy="beforeInteractive"
        >
          {JSON.stringify(websiteSchema)}
        </Script>

        <GlobalCustomerLoading>
          {children}
        </GlobalCustomerLoading>

        <CustomerNavigation />

        <Script
          src="https://pajara-connect-widget.pages.dev/pajara-connect.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
