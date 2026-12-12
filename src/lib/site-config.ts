export const siteConfig = {
  name: "Umut Cingisiz",
  role: "Bilgisayar Mühendisi · Full-Stack Developer",
  /** SEO / işveren aramaları — şehir + ülke */
  city: "Gaziantep",
  country: "Türkiye",
  location: "Gaziantep, Türkiye",
  degree: "Bilgisayar Mühendisi",
  university: "Doğu Akdeniz Üniversitesi",
  universityUrl: "https://www.emu.edu.tr/",
  workModes: ["Remote", "Hibrit", "Türkiye"] as const,
  availability: "Yeni iş fırsatları için uygun",
  availabilityLabel: "Müsait",
  availabilityDetail: "Yeni iş fırsatları için uygun",
  profileImage: "/profile.jpg",
  resumePath: "/resume.pdf",
  /** Ana sayfa GitHub repoları + profil yedek görseli */
  githubUsername: "UmutCingisiz",
  /**
   * Ana sayfa proje repoları, yeni işler önde.
   * Public API’de görünmeyenler `repoCatalog` yedeğiyle yine listelenir.
   */
  pinnedRepos: [
    "aspa-sigorta",
    "zeki_dekorasyon_final",
    "dyt_web",
    "diyetetik",
    "Aras-Mali",
    "UmutCingisiz-portfolio",
    "Bloomedu",
  ] as const,
  /**
   * Public GitHub listesinde olmayan repolar için yedek kart.
   * API yanıtı gelirse o kazanır.
   */
  repoCatalog: {
    "aspa-sigorta": {
      description: "ASPA Sigorta web sitesi",
      language: "HTML",
    },
    zeki_dekorasyon_final: {
      description: "Zeki Dekorasyon web sitesi",
      language: "TypeScript",
    },
    dyt_web: {
      description: "Dyt. Bilal Ayten klinik web sitesi — Next.js, OpenNext & Cloudflare Workers",
      language: "TypeScript",
    },
    diyetetik: {
      description: "",
      language: "Go",
    },
    "Aras-Mali": {
      description: "Aras Mali Müşavirlik kurumsal web sitesi",
      language: "TypeScript",
    },
  } as Record<string, { description: string; language: string }>,
  /**
   * Temel eğitim repoları — feed’de gizlenmez, “Temel eğitim” etiketiyle durur.
   * Profil README’si buraya girmez.
   */
  foundationRepos: [
    "Instructive-Basic_HTML-CSS",
    "Java-Examples",
    "C-examples",
  ] as const,
  /**
   * Kişisel hesap dışında kalan (ekip/org) veya alternatif tam adlar.
   * İlk başarılı API yanıtı kullanılır.
   */
  pinnedRepoSources: {
    Bloomedu: ["somethn7/Bloomedu", "gozdeertas/Bloomedu"],
    "UmutCingisiz-portfolio": ["UmutCingisiz/UmutCingisiz-portfolio"],
  } as Record<string, readonly string[]>,
  /**
   * GitHub API dil alanı boş gelen repolar için dürüst override
   * (ör. Java Examples — API null dönebilir).
   */
  githubLanguageOverrides: {
    "java-examples": "Java",
    javaexamples: "Java",
    // Bloomedu RN/Express repo — API bazen null dönebilir
    bloomedu: "TypeScript",
  } as Record<string, string>,
  /** Portfolyo terminal — UC + cmd */
  terminal: {
    name: "ucmd",
    version: "1.0",
    tagline: "Komutlarla sitede gez",
  },
  headline: "Modern, Ölçeklenebilir, Yüksek performanslı.",
  description:
    "Bir özelliği tek başına değil, veri modeli, güvenlik ve yayın adımıyla birlikte ele alırım. Amacım ekranda duran bir demo değil; bakımı yapılabilir, büyüyebilen bir ürün bırakmak.",
  shortBio:
    "Kullanıcı deneyimini merkeze alan, modern web teknolojileriyle ölçeklenebilir full-stack mimariler, yapay zeka destekli çözümler ve yüksek performanslı uygulamalar inşa ediyorum.",
  email: "cingisizumut1@gmail.com",
  github: "https://github.com/UmutCingisiz",
  /** CI / Actions — profil değil, bu portfolyo reposu */
  githubRepo: "https://github.com/UmutCingisiz/UmutCingisiz-portfolio",
  linkedin: "https://www.linkedin.com/in/umut-ibrahim-cingisiz-878053309",
  stats: [
    { label: "Okul", value: "Doğu Akdeniz Üniversitesi" },
    { label: "Konum", value: "Gaziantep · Remote" },
    { label: "Odak", value: "Full-stack" },
  ],
  currentFocus: "Full-stack ürünler: auth, veri ve güvenli formlar.",
  techStack: [
    {
      group: "Frontend ve mobil",
      items: [
        "React",
        "Next.js",
        "React Native",
        "TypeScript",
        "Tailwind CSS",
        "Motion",
      ],
    },
    {
      group: "Backend ve veri",
      items: [
        "Node.js",
        "Express",
        "Server Actions",
        "Auth.js",
        "PostgreSQL",
        "Neon",
        "Drizzle ORM",
        "Redis",
        "Firebase",
      ],
    },
    {
      group: "İçerik ve CMS",
      items: ["MDX", "Sanity", "Zod", "ISR / SSG"],
    },
    {
      group: "Dil ve akademik",
      items: ["Python", "Java", "C", "Veri yapıları", "OOP", "Algoritma"],
    },
    {
      group: "AI ve ürün",
      items: ["OpenAI API", "Prompt akışları", "Adaptif öğrenme", "REST"],
    },
    {
      group: "Araçlar ve operasyon",
      items: ["Git", "GitHub Actions", "Vercel", "Cloudflare Workers", "Resend", "Cloudflare Turnstile"],
    },
  ],
} as const;
