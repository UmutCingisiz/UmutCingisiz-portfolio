import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { getDictionary } from "@/i18n/dictionaries";
import { getRequestLocale } from "@/i18n/get-locale";

export async function AboutSection() {
  const locale = await getRequestLocale();
  const dictionary = getDictionary(locale);

  return (
    <section
      id="about"
      className="relative overflow-hidden scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-14">
          <div>
            <SectionEyebrow>{dictionary.about.eyebrow}</SectionEyebrow>
            <h2 className="mt-3 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dictionary.about.title}
            </h2>
            <p className="mt-4 text-pretty text-sm leading-7 text-muted-foreground sm:text-base">
              {dictionary.about.description}
            </p>
            <p className="mt-4">
              <Link
                href="/about"
                className="text-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-signal"
              >
                {dictionary.about.moreLink}
              </Link>
            </p>
          </div>

          <div className="grid gap-8 sm:gap-10">
            {dictionary.about.cards.map((card, index) => (
              <Reveal key={card.title} index={index}>
                <article className="min-w-0">
                  <p className="font-mono text-[0.65rem] tracking-wide text-muted-foreground">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {card.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
