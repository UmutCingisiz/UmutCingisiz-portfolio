import { siteConfig } from "@/lib/site-config";

/** Arama ve snippet için doğal anahtar ifadeler — meta keywords + içerik planı. */
export const seoKeywords = [
  "Umut Cingisiz",
  "umutcingisiz",
  "Bilgisayar Mühendisi",
  "Yazılım Mühendisi",
  "yazılım mühendisi",
  "full stack developer",
  "full-stack developer",
  "full stack mühendis",
  "Doğu Akdeniz Üniversitesi",
  "EMU mezunu",
  "bilgisayar mühendisliği mezunu",
  "portfolyo",
  "developer portfolyo",
  "Gaziantep yazılım",
  "Gaziantep mühendis",
  "Türkiye remote developer",
  "remote yazılım mühendisi",
  "Next.js developer Türkiye",
  "TypeScript developer",
  "işe alım",
  "freelance full stack",
] as const;

export const homePageTitle =
  "Umut Cingisiz | Full-Stack Yazılım Mühendisi · Gaziantep · Remote";

export const homePageDescription =
  "Doğu Akdeniz Üniversitesi Bilgisayar Mühendisliği mezunu full-stack yazılım mühendisi. Gaziantep / Türkiye; remote ve hibrit iş fırsatları. Next.js, TypeScript ve üretim portfolyo projeleri.";

export const aboutPageTitle = "Hakkımda | Bilgisayar Mühendisi · Full-Stack";

export const aboutPageDescription =
  "Umut Cingisiz — Doğu Akdeniz Üniversitesi mezunu Bilgisayar Mühendisi ve full-stack yazılım geliştiricisi. Gaziantep, Türkiye; remote çalışma. Portfolyo, projeler ve iş birliği.";

export const projectsListDescription =
  "Full-stack portfolyo projeleri: kurumsal web, Next.js ürünleri ve yayında olan yazılım çalışmaları — Umut Cingisiz.";

/** Schema.org `knowsAbout` — siteConfig ile hizalı. */
export function seoKnowsAbout(): string[] {
  const fromStack = siteConfig.techStack.flatMap((g) => g.items);
  return [
    "Full-stack development",
    "Software engineering",
    "Web development",
    "Bilgisayar mühendisliği",
    ...fromStack,
  ];
}

export type FaqItem = { question: string; answer: string };

/** İşveren / recruiter aramaları için SSS (görünür metin + JSON-LD). */
export function recruiterFaqTr(): FaqItem[] {
  const { name, degree, university, city, country, workModes, role } =
    siteConfig;
  return [
    {
      question: `${name} kimdir?`,
      answer: `${name}, ${city} (${country}) merkezli ${role}. Üretim odaklı full-stack portfolyo ve kurumsal web projeleri geliştirir.`,
    },
    {
      question: "Hangi üniversiteden mezun?",
      answer: `${university} ${degree} mezunu.`,
    },
    {
      question: "Remote çalışıyor mu?",
      answer: `Evet. ${workModes.join(", ")} modelleri için uygun; Türkiye ve uluslararası remote ekiplerle çalışabilir.`,
    },
    {
      question: "Full-stack hangi teknolojiler?",
      answer:
        "Next.js, React, TypeScript, Node.js, PostgreSQL (Neon), Drizzle, Redis, Auth.js ve Vercel üzerinde yayınlanan ürünler.",
    },
    {
      question: "Portfolyo ve CV nerede?",
      answer:
        "Projeler /projects sayfasında; özgeçmiş /api/resume üzerinden indirilebilir. İletişim formu ve e-posta ile iş teklifleri için ulaşılabilir.",
    },
  ];
}
