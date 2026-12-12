import { recruiterFaqTr } from "@/lib/seo-profile";

type Props = {
  id?: string;
  title?: string;
  className?: string;
};

/** Recruiter aramaları için görünür SSS — JSON-LD ile eşleşir. */
export function SeoFaqSection({
  id = "faq",
  title = "Sık sorulan sorular",
  className = "",
}: Props) {
  const items = recruiterFaqTr();

  return (
    <section
      id={id}
      className={`scroll-mt-28 px-4 py-16 sm:px-6 sm:py-20 ${className}`}
      aria-labelledby={`${id}-heading`}
    >
      <div className="mx-auto max-w-3xl">
        <h2
          id={`${id}-heading`}
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          İşverenler ve iş birliği arayan ekipler için özet bilgiler.
        </p>
        <dl className="mt-8 space-y-6">
          {items.map((item) => (
            <div
              key={item.question}
              className="rounded-xl border border-border bg-card/40 px-4 py-4 sm:px-5 sm:py-5"
            >
              <dt className="text-base font-semibold text-foreground">
                {item.question}
              </dt>
              <dd className="mt-2 text-sm leading-7 text-muted-foreground">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
