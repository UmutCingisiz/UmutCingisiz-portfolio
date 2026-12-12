import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { HiddenTerminal } from "@/components/hidden-terminal";
import { NetworkStatus } from "@/components/network-status";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/json-ld";
import { SkipToContent } from "@/components/skip-to-content";
import { getDictionary } from "@/i18n/dictionaries";
import { getRequestLocale } from "@/i18n/get-locale";
import { LocaleProvider } from "@/i18n/locale-provider";
import { siteGraphJsonLd } from "@/lib/json-ld";
import { getSiteMetadata } from "@/lib/site-metadata";
import "./fonts/fonts.css";
import "./globals.css";

export const metadata = getSiteMetadata();

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();
  const dictionary = getDictionary(locale);

  return (
    <html lang={locale} className="dark min-h-screen">
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <LocaleProvider locale={locale} dictionary={dictionary}>
          <JsonLd data={siteGraphJsonLd()} />
          <SkipToContent />
          <SiteHeader />
          <main id="main-content" className="flex w-full flex-grow flex-col">
            {children}
          </main>
          <HiddenTerminal />
          <NetworkStatus />
          <Suspense fallback={null}>
            <Analytics />
          </Suspense>
          <Suspense fallback={null}>
            <SpeedInsights />
          </Suspense>
        </LocaleProvider>
      </body>
    </html>
  );
}
