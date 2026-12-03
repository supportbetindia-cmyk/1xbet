import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Archivo } from "next/font/google";
import { SiteChrome } from "@/components/SiteChrome";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Display face. A heavy grotesque with tight tracking — the register sports
// broadcast and game storefronts use. Replaces the editorial serif, which read
// as fashion magazine rather than competition.
const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
});

// Used for every figure on the site — balances, multipliers, jackpots — so
// live-updating numbers stay on a fixed grid instead of shifting each tick.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.1xbetgames.co"),
  title: {
    default: "1xBet | Online sports betting | Casino Games in India",
    template: "%s · 1xBet",
  },
  description:
    "Explore 1xBet India for sports betting, casino games, and online entertainment. Access 1xBet Login India, download the 1xBet App, and enjoy easy account access.",
  icons: {
    icon: "/1xbet.svg",
  },
  verification: {
    google: "mmvP9t_z162pvkaFlg_UogH7p0dV3adOYy3paBVfhf0",
  },
  alternates: {
    canonical: "./",
  },
};


export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} h-full antialiased`}
    >
      <head>
     <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5GK39ZD2"
          strategy="afterInteractive"
        />

        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'GTM-5GK39ZD2');
          `}
        </Script>




        {/*
          Scroll reveals render their hidden state into the server HTML, so
          without JS the landing copy would ship invisible. This is the whole
          page's content on an SEO-facing route, so it gets a hard fallback
          rather than a caveat.
        */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-fg">
        {/* Header, footer, auth modal and toast are shared by every route. */}
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
