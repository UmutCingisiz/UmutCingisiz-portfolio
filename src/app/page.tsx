import type { Metadata } from "next";
import { AboutSection } from "@/components/about-section";
import { ContactSection } from "@/components/contact-section";
import { ContactSuccessToast } from "@/components/contact-success-toast";
import { HashScroll } from "@/components/hash-scroll";
import { TerminalPrompt } from "@/components/terminal-prompt";
import { FeaturedProjects } from "@/components/featured-projects";
import { GithubActivitySection } from "@/components/github-activity-section";
import { Hero } from "@/components/hero-section";
import { HiringProofSection } from "@/components/hiring-proof-section";
import { JsonLd } from "@/components/json-ld";
import { SkillsSection } from "@/components/skills-section";
import { StatusBanner } from "@/components/status-banner";
import { withSiteFooter } from "@/components/with-site-footer";
import { SeoFaqSection } from "@/components/seo-faq-section";
import { homePageGraphJsonLd } from "@/lib/json-ld";
import {
  homePageDescription,
  homePageTitle,
  seoKeywords,
} from "@/lib/seo-profile";
import { pageSocial } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: { absolute: homePageTitle },
  description: homePageDescription,
  keywords: [...seoKeywords],
  ...pageSocial("/", {
    title: homePageTitle,
    description: homePageDescription,
  }),
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ contact?: string; resume?: string }>;
}) {
  const sp = await searchParams;
  const contactSuccess = sp.contact === "sent";
  const resumeMissing = sp.resume === "missing";
  const resumeLimited = sp.resume === "limited";

  return withSiteFooter(
    <>
      <JsonLd data={homePageGraphJsonLd()} />
      <HashScroll />
      <ContactSuccessToast active={contactSuccess} />
      <StatusBanner
        resumeLimited={resumeLimited}
        resumeMissing={resumeMissing}
      />
      {/* Akış: Hero → shell → About → Projeler → Skills → Hiring → GitHub → İletişim */}
      <Hero />
      <TerminalPrompt />
      <AboutSection />
      <FeaturedProjects />
      <SkillsSection />
      <HiringProofSection />
      {/* Suspense yok: skeleton→içerik swap desktop footer CLS (~0.26) üretiyordu. */}
      <GithubActivitySection />
      <ContactSection contactSuccess={contactSuccess} />
      <SeoFaqSection className="border-t border-border bg-muted/10" />
    </>,
  );
}
