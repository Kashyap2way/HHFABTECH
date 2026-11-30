"use client";

import "katex/dist/katex.min.css";
import katex from "katex";
import { useMemo } from "react";

export type FormulaItem = {
  step: string;
  title: string;
  /** LaTeX, built from constant templates only */
  tex: string;
  note: string;
  /** LaTeX with your numbers substituted, optional */
  live?: string;
};

const render = (tex: string, display = true) =>
  katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    output: "htmlAndMathml",
    trust: false,
    strict: "ignore",
  });

/** Dark engineering-style formula cards. Input is constant LaTeX templates plus formatted numbers. */
export default function RollBendFormulas({ items }: { items: readonly FormulaItem[] }) {
  const html = useMemo(
    () => items.map((it) => ({ a: render(it.tex), b: it.live ? render(it.live) : null })),
    [items],
  );
  return (
    <ol className="grid gap-4 lg:grid-cols-2">
      {items.map((it, i) => (
        <li
          key={it.step}
          className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_1px_0_rgb(255_255_255/0.08)_inset] backdrop-blur-xl sm:p-6"
        >
          <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.35),transparent_70%)] blur-2xl" />
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">
            {it.step}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">{it.title}</h3>
          <div
            className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-black/40 px-3 py-1 text-[1.05rem] text-white [&_.katex-display]:my-3"
            // biome-ignore lint/security/noDangerouslySetInnerHTML: KaTeX output from constant templates (trust: false)
            dangerouslySetInnerHTML={{ __html: html[i].a }}
          />
          <p className="mt-3 text-[14px] leading-relaxed text-[#b9b4dd]">{it.note}</p>
          {html[i].b ? (
            <div
              className="mt-3 overflow-x-auto rounded-2xl border border-[#4fb3ff]/25 bg-[#4fb3ff]/[0.07] px-3 py-1 text-[#bfe4ff] [&_.katex-display]:my-2.5"
              // biome-ignore lint/security/noDangerouslySetInnerHTML: KaTeX output from numbers only (trust: false)
              dangerouslySetInnerHTML={{ __html: html[i].b as string }}
            />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
