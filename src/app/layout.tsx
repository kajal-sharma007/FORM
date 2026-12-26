import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/newsreader/400-italic.css";
import "./globals.css";
import "./exploration.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "FORM. — Architecture & Interior Design",
  description: "From imagination to existence. FORM. is an architecture and interior design studio. Walk through The Courtyard House, an architectural concept study.",
  openGraph: {
    title: "FORM. — Architecture & Interior Design",
    description: "From imagination to existence. Explore The Courtyard House.",
    type: "website",
    images: [{ url: "/images/courtyard.webp", width: 1536, height: 1024, alt: "The Courtyard House concept" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
