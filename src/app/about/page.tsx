import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { SeoFaqSection } from "@/components/seo-faq-section";
import { withSiteFooter } from "@/components/with-site-footer";
import { aboutPageGraphJsonLd } from "@/lib/json-ld";
import {
  aboutPageDescription,
  aboutPageTitle,
  seoKeywords,
} from "@/lib/seo-profile";
import { pageSocial } from "@/lib/site-metadata";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: aboutPageTitle,
  description: aboutPageDescription,
  keywords: [...seoKeywords],
  ...pageSocial("/about", {
    title: aboutPageTitle,
    description: aboutPageDescription,
  }),
};

export default function AboutPage() {
  const workModes = siteConfig.workModes.join(" · ");

  return withSiteFooter(
    <>
      <JsonLd data={aboutPageGraphJsonLd()} />
      <article className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-[0.65rem] tracking-wide text-muted-foreground">
            about.profile
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {siteConfig.name} — {siteConfig.degree} &amp; full-stack yazılım
            mühendisi
          </h1>
          <p className="mt-4 text-pretty text-base leading-8 text-muted-foreground">
            {siteConfig.university} {siteConfig.degree} mezunuyum.{" "}
            {siteConfig.city}, {siteConfig.country} merkezli çalışıyorum;{" "}
            <strong className="font-medium text-foreground">{workModes}</strong>{" "}
            iş modelleri için uygunum. Bu site hem{" "}
            <strong className="font-medium text-foreground">portfolyo</strong>{" "}
            hem de üretimde kullandığım mühendislik pratiklerinin kanıt
            yüzeyidir: auth, veri modeli, güvenli formlar ve ölçülebilir
            performans.
          </p>
          <p className="mt-4 text-pretty text-base leading-8 text-muted-foreground">
            {siteConfig.shortBio} İş teklifleri, remote pozisyonlar ve proje
            işbirlikleri için{" "}
            <Link href="/#contact" className="text-foreground underline underline-offset-4 hover:text-signal">
              iletişim
            </Link>{" "}
            bölümünden veya{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-foreground underline underline-offset-4 hover:text-signal"
            >
              e-posta
            </a>{" "}
            ile ulaşabilirsiniz.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <section className="rounded-xl border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground">Eğitim</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {siteConfig.university}
                <br />
                {siteConfig.degree}
              </p>
            </section>
            <section className="rounded-xl border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground">
                Konum &amp; çalışma
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {siteConfig.location}
                <br />
                {workModes}
              </p>
            </section>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="btn-signal inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold"
            >
              Portfolyo projeleri
            </Link>
            <Link
              href="/"
              className="btn-outline-rise inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold"
            >
              Ana sayfa
            </Link>
            <a
              href="/api/resume?v=1.1"
              download
              className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              CV indir
            </a>
          </div>
        </div>
      </article>
      <SeoFaqSection />
    </>,
  );
}
