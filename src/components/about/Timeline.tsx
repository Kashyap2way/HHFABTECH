import { ArrowUpRightIcon } from "lucide-react";
import { Container } from "@/components/sections/Container";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { HH_ENGITECH } from "@/lib/site";
import { cn } from "@/lib/utils";

export type Milestone = {
  /** Display year, e.g. "1990s" */
  year: string;
  /** Machine-readable year for <time>, e.g. "1990" */
  dateTime: string;
  title: string;
  text: string;
  /** Optional outbound link shown under the text */
  link?: { href: string; label: string };
};

export const milestones: readonly Milestone[] = [
  {
    year: "1967",
    dateTime: "1967",
    title: "Foundation as HH Brothers",
    text: "Started a heavy fabrication business under the name HH Brothers, laying the foundation for a legacy of precision engineering.",
  },
  {
    year: "1990s",
    dateTime: "1990",
    title: "Manufacturing expansion",
    text: "Expanded operations through HH Engineering, HH Agrotech and Bhoomi Engineering, strengthening fabrication capabilities.",
  },
  {
    year: "2021",
    dateTime: "2021",
    title: "HH Engitech",
    text: "Established HH Engitech to manufacture tippers, trailers and heavy engineering products.",
    link: { href: HH_ENGITECH.url, label: `Visit ${HH_ENGITECH.host}` },
  },
  {
    year: "2026",
    dateTime: "2026",
    title: "HH FABTECH",
    text: "A dedicated division for premium petroleum, chemical, stainless steel and water tankers, manufactured to industry standards.",
  },
];

/**
 * Semantic timeline (<ol> + <time>) on a dark premium band.
 * Mobile/tablet: single column with the rail on the left.
 * Desktop: cards alternate either side of a centred rail.
 */
export function Timeline() {
  return (
    <section
      aria-labelledby="journey-title"
      className="relative isolate overflow-hidden bg-brand-deep py-16 text-white md:py-24"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_10%_0%,rgb(111_66_193/0.45),transparent_70%),radial-gradient(40%_50%_at_95%_100%,rgb(244_180_0/0.14),transparent_70%)]"
      />
      <Container>
        <SectionHeading
          id="journey-title"
          tone="light"
          eyebrow="Our journey"
          title="From a fabrication workshop to a focused tanker builder"
          description="Nearly six decades of heavy engineering, now concentrated on petroleum, chemical, stainless steel and water tankers."
        />

        <ol className="relative mx-auto max-w-5xl">
          {/* Rail */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[1.375rem] w-px bg-gradient-to-b from-gold/10 via-gold/50 to-gold lg:left-1/2 lg:-translate-x-1/2"
          />
          {milestones.map((m, i) => {
            const right = i % 2 === 1;
            const last = i === milestones.length - 1;
            return (
              <li
                key={m.year}
                className="reveal relative grid grid-cols-[2.75rem_1fr] gap-5 pb-10 last:pb-0 lg:grid-cols-[1fr_3.5rem_1fr] lg:gap-8 lg:not-first:-mt-28"
              >
                {/* Node */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 mt-5 flex size-11 items-center justify-center rounded-full border-4 border-brand-deep text-xs font-bold shadow-[0_0_0_6px_rgb(244_180_0/0.2)] lg:col-start-2 lg:row-start-1 lg:mx-auto lg:size-14",
                    last ? "bg-gold text-brand-dark" : "bg-brand text-gold",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <article
                  className={cn(
                    "rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-[0_30px_60px_-36px_rgb(0_0_0/0.6)] backdrop-blur transition-transform duration-500 hover:-translate-y-1 md:p-7 lg:row-start-1",
                    right ? "lg:col-start-3" : "lg:col-start-1 lg:text-right",
                  )}
                >
                  <time
                    dateTime={m.dateTime}
                    className="inline-block rounded-full bg-gold/15 px-3 py-1 text-sm font-bold text-gold"
                  >
                    {m.year}
                  </time>
                  <h3 className="mt-3 text-xl font-semibold md:text-2xl">
                    {m.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-white/80">{m.text}</p>
                  {m.link ? (
                    <a
                      href={m.link.href}
                      target="_blank"
                      rel="noopener"
                      className="mt-4 inline-flex items-center gap-1.5 font-semibold text-gold underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-gold/50 focus-visible:outline-none"
                    >
                      {m.link.label}
                      <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
