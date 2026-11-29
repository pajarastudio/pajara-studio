
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Analytics from "./analytics";

const siteUrl = "https://pajara-website.pajarastd.workers.dev";

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Pajara Studio",
  alternateName: "Pajara",
  url: `${siteUrl}/`,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  alternates: {
    canonical: "/",
  },

  verification: {
    google: "bf5igmY7oAVkRVqJ0qISDIzdQidiyKJWV3qoK739u90",
  },

  title: {
    default: "Jasa Desain Grafis & Branding | Pajara Studio",
    template: "%s — Pajara Studio",
  },

  description:
    "Pajara Studio adalah studio desain grafis dari Tanah Pasundan yang menyediakan jasa desain logo, branding, promosi, social media, banner, kemasan, dan menu untuk membangun identitas visual brand.",

  keywords: [
    "Pajara Studio",
    "jasa desain grafis",
    "jasa desain Bogor",
    "graphic design Bogor",
    "desain logo",
    "branding",
    "desain promosi",
    "desain Instagram",
    "desain banner",
    "desain kemasan",
    "desain menu",
  ],

  authors: [
    {
      name: "Muhamad Rijik Rifa'i",
    },
  ],

  creator: "Pajara Studio",
  publisher: "Pajara Studio",
  applicationName: "Pajara Studio",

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
    title: "Jasa Desain Grafis & Branding | Pajara Studio",
    description:
      "Studio desain grafis dari Tanah Pasundan yang menyediakan layanan logo, branding, desain promosi, social media, banner, kemasan, dan menu.",
    images: [
      {
        url: "/755809946_17926162029385149_3739923509439876817_n.jpg",
        width: 1200,
        height: 1200,
        alt: "Logo Pajara Studio",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Jasa Desain Grafis & Branding | Pajara Studio",
    description:
      "Studio desain grafis dari Tanah Pasundan. Identitas visual dan desain yang punya arah.",
    images: [
      "/755809946_17926162029385149_3739923509439876817_n.jpg",
    ],
  },

  icons: {
    icon: [
      {
        url: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: "/icon-192.png",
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
          id="pajara-website-schema"
          type="application/ld+json"
          strategy="beforeInteractive"
        >
          {JSON.stringify(websiteSchema)}
        </Script>

        <Analytics />
        {children}

        <Script
          src="https://pajara-connect-widget.pages.dev/pajara-connect.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
