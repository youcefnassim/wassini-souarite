import type { Metadata } from "next";
import Image from "next/image";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wassini Souarite — Living the American Dream. One Story at a Time.",
  description:
    "Cinematic personal portfolio of Wassini Souarite, an Algerian content creator, storyteller, and public speaker documenting everyday life, immigration journeys, and cultural discoveries in the United States.",
  keywords: [
    "Wassini Souarite",
    "Algerian Creator",
    "US Lifestyle Vlog",
    "Public Speaker",
    "Immigration Story",
    "Cinematic Documentary",
    "New York Vlogs",
  ],
  authors: [{ name: "Wassini Souarite" }],
  openGraph: {
    title: "Wassini Souarite — Living the American Dream. One Story at a Time.",
    description:
      "Explore cinematic documentaries, daily vlogs, road trips, and inspiring speeches from Algerian creator Wassini Souarite in the USA.",
    url: "https://americanadz.com",
    siteName: "Wassini Souarite Cinematic Portfolio",
    images: [
      {
        url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200&auto=format&fit=crop",
        width: 1200,
        height: 630,
        alt: "Wassini Souarite Cinematic Portfolio Hero",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wassini Souarite — Living the American Dream.",
    description: "Algerian Creator • Storyteller • Speaker in the USA.",
    images: ["https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200&auto=format&fit=crop"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Wassini Souarite",
  url: "https://americanadz.com",
  jobTitle: "Content Creator, Public Speaker & Storyteller",
  nationality: "Algerian",
  workLocation: {
    "@type": "Place",
    address: {
      "@type": "PostalAddress",
      addressCountry: "USA",
    },
  },
  description:
    "Algerian content creator documenting his journey and everyday life in the United States through cinematic videos, vlogs, documentaries, and public speaking.",
  sameAs: [
    "https://youtube.com/@wassinisouarite",
    "https://instagram.com/wassinisouarite",
    "https://facebook.com/wassinisouarite",
    "https://tiktok.com/@wassinisouarite",
    "https://linkedin.com/in/wassinisouarite",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} bg-[#070707] text-white antialiased font-sans`}
      >
        {/* GPU-composited static background image (avoids bg-fixed + backdrop-blur scroll repaints) */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#070707]">
          <Image
            src="/background.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            quality={75}
            className="object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-[#070707]/55" />
        </div>
        {children}
      </body>
    </html>
  );
}
