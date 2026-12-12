import { ogSiteDescription } from "@/lib/og-brand";
import { recruiterFaqTr, seoKnowsAbout } from "@/lib/seo-profile";
import { siteConfig } from "@/lib/site-config";
import { canonicalFor, getSiteOrigin } from "@/lib/site-url";

type JsonLd = Record<string, unknown>;

export function personJsonLd(): JsonLd {
  const origin = getSiteOrigin();
  return {
    "@type": "Person",
    "@id": `${origin}/#person`,
    name: siteConfig.name,
    alternateName: [
      "umutcingisiz",
      "UmutCingisiz",
      "umut cingisiz",
      "Umut Ibrahim Cingisiz",
    ],
    givenName: "Umut",
    familyName: "Cingisiz",
    url: origin,
    jobTitle: [
      siteConfig.degree,
      "Yazılım Mühendisi",
      "Full-Stack Developer",
      "Full-Stack Yazılım Mühendisi",
    ],
    description: ogSiteDescription,
    email: siteConfig.email,
    knowsAbout: seoKnowsAbout(),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: siteConfig.university,
      url: siteConfig.universityUrl,
    },
    homeLocation: {
      "@type": "Place",
      name: siteConfig.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: siteConfig.city,
        addressCountry: "TR",
      },
    },
    workLocation: siteConfig.workModes.map((mode) => ({
      "@type": "Place",
      name: mode,
    })),
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.city,
      addressCountry: "TR",
    },
    nationality: {
      "@type": "Country",
      name: siteConfig.country,
    },
    sameAs: [
      origin,
      "https://www.umutcingisiz.com",
      siteConfig.github,
      siteConfig.linkedin,
    ],
    image: canonicalFor(siteConfig.profileImage),
  };
}

export function websiteJsonLd(): JsonLd {
  const origin = getSiteOrigin();
  return {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: `${siteConfig.name} — portfolyo`,
    alternateName: [
      "umutcingisiz",
      "umutcingisiz.com",
      "Umut Cingisiz portfolyo",
    ],
    url: origin,
    description: ogSiteDescription,
    inLanguage: "tr-TR",
    publisher: { "@id": `${origin}/#person` },
    about: { "@id": `${origin}/#person` },
  };
}

export function profilePageJsonLd(path = "/"): JsonLd {
  const origin = getSiteOrigin();
  const url = canonicalFor(path);
  return {
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name: `${siteConfig.name} — profil`,
    description: ogSiteDescription,
    inLanguage: "tr-TR",
    isPartOf: { "@id": `${origin}/#website` },
    mainEntity: { "@id": `${origin}/#person` },
  };
}

export function faqPageJsonLd(items: { question: string; answer: string }[]): JsonLd {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(
  crumbs: { name: string; path: string }[],
): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: canonicalFor(crumb.path),
    })),
  };
}

/** Root layout: site-wide Person + WebSite @graph (route-specific graphs live in pages). */
export function siteGraphJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [personJsonLd(), websiteJsonLd()],
  };
}

/** Home page: ProfilePage + FAQPage matching the visible recruiter FAQ section. */
export function homePageGraphJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [profilePageJsonLd("/"), faqPageJsonLd(recruiterFaqTr())],
  };
}

export function aboutPageGraphJsonLd(): JsonLd {
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@graph": [
      profilePageJsonLd("/about"),
      breadcrumbJsonLd([
        { name: "Ana sayfa", path: "/" },
        { name: "Hakkımda", path: "/about" },
      ]),
      faqPageJsonLd(recruiterFaqTr()),
      {
        "@type": "WebPage",
        "@id": `${origin}/about#webpage`,
        url: canonicalFor("/about"),
        name: "Hakkımda",
        description: ogSiteDescription,
        inLanguage: "tr-TR",
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#person` },
      },
    ],
  };
}

export function blogPostingJsonLd(input: {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: readonly string[];
}): JsonLd {
  const url = canonicalFor(`/blog/${input.slug}`);
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    datePublished: input.date,
    dateModified: input.date,
    url,
    mainEntityOfPage: url,
    keywords: input.tags.join(", "),
    inLanguage: "tr-TR",
    author: { "@id": `${origin}/#person` },
    publisher: { "@id": `${origin}/#person` },
  };
}

export function projectCreativeWorkJsonLd(input: {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: readonly string[];
  repo?: string;
  demo?: string;
}): JsonLd {
  const url = canonicalFor(`/projects/${input.slug}`);
  const origin = getSiteOrigin();
  const sameAs = [input.demo, input.repo].filter(
    (value): value is string => Boolean(value),
  );

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: input.title,
    description: input.description,
    datePublished: input.date,
    url,
    keywords: input.tags.join(", "),
    inLanguage: "tr-TR",
    author: { "@id": `${origin}/#person` },
    creator: { "@id": `${origin}/#person` },
    ...(input.repo ? { codeRepository: input.repo } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
