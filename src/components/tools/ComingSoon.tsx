import Link from "next/link";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Container } from "@/components/sections/Container";

const grid =
  "bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:44px_44px]";

/** Shared dark "coming soon" page for tools that are planned but not built yet. */
export function ComingSoon({
  name,
  headline,
  summary,
  planned,
}: {
  name: string;
  headline: string;
  summary: string;
  planned: readonly string[];
}) {
  return (
    <div className="bg-[#05060b] text-white">
      <section className="relative isolate overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 ${grid} [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]`} />
        <div aria-hidden="true" className="absolute -top-40 left-1/4 -z-10 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.45),transparent_65%)] blur-3xl" />
        <div aria-hidden="true" className="absolute -top-24 right-0 -z-10 size-[30rem] rounded-full bg-[radial-gradient(circle,rgb(47_139_255/0.35),transparent_65%)] blur-3xl" />
        <Container>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 font-mono text-xs tracking-[0.2em] text-[#d5d0f5] uppercase backdrop-blur">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#ffb55e] shadow-[0_0_10px_#ffb55e]" />
            Coming soon
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">
            <span className="bg-linear-to-r from-[#b9a8ff] via-[#8fa8ff] to-[#5cc8ff] bg-clip-text text-transparent">
              {name}
            </span>
          </h1>
          <p className="mt-3 font-mono text-sm tracking-[0.18em] text-[#8f7dff] uppercase">{headline}</p>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-[#b9b4dd]">{summary}</p>

          <div className="mt-10 max-w-2xl rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_1px_0_rgb(255_255_255/0.1)_inset] backdrop-blur-2xl sm:p-8">
            <h2 className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">Planned</h2>
            <ul className="mt-3 grid gap-2.5 text-[15px] leading-relaxed text-[#d5d0f5]">
              {planned.map((p) => (
                <li key={p} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-to-r from-[#7c5cff] to-[#2f8bff]" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <TrackedLink
              href="/contact#inquiry"
              event={{ name: "cta_click", label: `${name} interest`, location: "coming_soon" }}
              className="inline-flex h-12 items-center rounded-full bg-linear-to-r from-[#7c5cff] to-[#2f8bff] px-7 text-sm font-semibold text-white shadow-[0_10px_30px_rgb(79_70_229/0.5)] transition hover:brightness-110 focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none"
            >
              Tell us what you need
            </TrackedLink>
            <Link href="/calculator" className="inline-flex h-12 items-center rounded-full border border-white/15 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
              Volume calculator
            </Link>
            <Link href="/roll-bend-calculator" className="inline-flex h-12 items-center rounded-full border border-white/15 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
              Bend calculator
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
