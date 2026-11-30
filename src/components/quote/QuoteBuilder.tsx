"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { DeliveryCalendar } from "@/components/ui/delivery-calendar";
import { fmt } from "@/lib/calculator/units";
import { estimateDelivery } from "@/lib/delivery";
import { track } from "@/lib/analytics/events";
import {
  ACCESSORIES,
  type AccessoryId,
  type CapacityUnit,
  defaultQuoteState,
  loadQuoteState,
  MATERIALS,
  type MaterialId,
  PRODUCTS,
  type ProductId,
  QUOTE_CFG,
  type QuoteState,
  quoteBaffles,
  quotePrice,
  saveQuoteState,
  sizeTank,
  toKL,
} from "@/lib/quote/core";
import { cn } from "@/lib/utils";
import type { QuoteSceneState } from "./quote-model";
import dynamic from "next/dynamic";

const Quote3DViewer = dynamic(
  () => import("./Quote3DViewer").then((m) => m.Quote3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[clamp(340px,52vh,560px)] min-h-[340px] place-items-center rounded-[1.25rem] border border-brand/15 bg-[#f3f0f9] text-sm text-[#5d566b]">
        Loading 3D preview…
      </div>
    ),
  },
);

const card =
  "rounded-[1.25rem] border border-brand/15 bg-white/85 p-5 shadow-[0_10px_30px_rgb(61_29_107/0.06)] backdrop-blur sm:p-6";
const fieldLabel = "mb-1.5 block text-xs font-semibold text-[#6b7280]";
const fieldBase =
  "h-12 w-full rounded-xl border border-[#d6d9e0] bg-white px-3.5 text-[15px] font-medium text-[#1f2330] outline-none focus-visible:border-gold-dark focus-visible:ring-3 focus-visible:ring-gold/40";

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={card}>
      <h2 className="mb-4 flex items-center gap-2.5 text-[17px] font-bold text-[#1f2330]">
        <b className="grid size-[26px] place-items-center rounded-full bg-brand text-xs text-white">
          {n}
        </b>
        {title}
      </h2>
      {children}
    </section>
  );
}

function AccessoryList({
  selected,
  onToggle,
  className,
}: {
  selected: readonly AccessoryId[];
  onToggle: (id: AccessoryId, on: boolean) => void;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      {ACCESSORIES.map((a) => (
        <label
          key={a.id}
          className="flex cursor-pointer items-start gap-2.5 rounded-[14px] border border-brand/15 bg-white p-3 text-[13px] leading-snug has-checked:border-gold-dark has-checked:bg-[#fffbef]"
        >
          <input
            type="checkbox"
            checked={selected.includes(a.id)}
            onChange={(e) => onToggle(a.id, e.target.checked)}
            className="mt-0.5 size-4 accent-brand"
          />
          <span>{a.name}</span>
        </label>
      ))}
    </div>
  );
}

export function QuoteBuilder() {
  const router = useRouter();
  const params = useSearchParams();
  const [s, setS] = useState<QuoteState>(defaultQuoteState);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [msg, setMsg] = useState("");
  const capRef = useRef<HTMLInputElement>(null);
  const startedRef = useRef(false);

  // Restore the session (shared with the calculator hand-off) after mount, then apply ?product=.
  useEffect(() => {
    const saved = loadQuoteState();
    const p = params.get("product");
    if (PRODUCTS.some((x) => x.id === p)) saved.product = p as ProductId;
    setS(saved);
    setNow(new Date());
    setHydrated(true);
  }, [params]);

  useEffect(() => {
    if (hydrated) saveQuoteState(s);
  }, [s, hydrated]);

  const set = (patch: Partial<QuoteState>) => setS((cur) => ({ ...cur, ...patch }));

  const density = s.density && s.density > 0 ? s.density : QUOTE_CFG.density[s.product];
  const capValue = Number.parseFloat(s.capacity);
  const kl = capValue > 0 ? toKL(capValue, s.unit, density) : 0;
  const litres = kl * 1000;
  const size = useMemo(() => sizeTank(litres), [litres]);
  const baf = useMemo(() => quoteBaffles(litres), [litres]);
  const price = quotePrice({ capacityKL: kl, material: s.material, accessories: s.accessories });
  const delivery = useMemo(
    () => (now ? estimateDelivery(now, kl) : null),
    [now, kl],
  );

  const sceneState = useMemo<QuoteSceneState | null>(
    () =>
      size
        ? { size, material: s.material, accessories: s.accessories, sections: baf.sections }
        : null,
    [size, s.material, s.accessories, baf.sections],
  );

  const productName = PRODUCTS.find((p) => p.id === s.product)?.name ?? "";
  const materialName = MATERIALS.find((m) => m.id === s.material)?.name ?? "";
  const money = (v: number | undefined) => (v === undefined ? "₹ X" : `₹ ${fmt(Math.round(v), 0)}`);

  const toggleAcc = (id: AccessoryId, on: boolean) =>
    set({
      accessories: on
        ? ACCESSORIES.filter((a) => a.id === id || s.accessories.includes(a.id)).map((a) => a.id)
        : s.accessories.filter((x) => x !== id),
    });

  function sendInquiry() {
    if (!kl) {
      setMsg('Please enter the tank capacity first, or use "Calculate now".');
      capRef.current?.focus();
      return;
    }
    setMsg("");
    const acc = ACCESSORIES.filter((a) => s.accessories.includes(a.id)).map((a) => a.name);
    const spec = [
      `Product: ${productName}`,
      `Capacity: ${fmt(kl, 2)} KL`,
      `Material: ${materialName}`,
      size
        ? `Size: ${size.W} mm wide × ${size.H} mm high × ${Math.round(size.L)} mm long`
        : "",
      `Baffle plates: ${baf.plates}`,
      `Accessories: ${acc.join(", ") || "none"}`,
      delivery
        ? `Estimated delivery: ${delivery.date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" })} (estimate)`
        : "",
      "Source: HH FABTECH quote builder",
    ]
      .filter(Boolean)
      .join("\n");
    track({
      name: "cta_click",
      label: "Send quote as inquiry",
      location: "quote_builder",
      product: productName,
    });
    router.push(
      `/contact?${new URLSearchParams({ cap: `${fmt(kl, 2)} KL`, spec, product: s.product })}#inquiry`,
    );
  }

  const tooSmall = kl > 0 && !size;

  return (
    <div className="grid gap-6">
      <ol className="flex flex-wrap gap-2" aria-label="Steps">
        {["Product", "Capacity", "Material", "Accessories", "Size and delivery"].map(
          (t, i) => (
            <li
              key={t}
              className="rounded-full bg-[#f1edf8] px-3.5 py-1.5 text-xs font-semibold text-brand"
            >
              {i + 1} {t}
            </li>
          ),
        )}
      </ol>

      {/* Live 3D + accessories */}
      <section
        aria-labelledby="q3d-acc"
        className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-stretch"
      >
        <Quote3DViewer state={sceneState} />
        <div className={cn(card, "lg:max-h-[560px] lg:overflow-auto")}>
          <h2 id="q3d-acc" className="mb-1 flex items-center gap-2.5 text-[17px] font-bold">
            <b className="grid size-[26px] place-items-center rounded-full bg-brand text-xs text-white">
              4
            </b>
            Accessories
          </h2>
          <p className="mb-3 text-[13px] text-[#6b7280]">
            Tick an accessory and it appears on the tanker.
          </p>
          <AccessoryList selected={s.accessories} onToggle={toggleAcc} />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <div className="grid gap-5">
          <Step n={1} title="Product">
            <label htmlFor="qProduct" className={fieldLabel}>
              Tanker type
            </label>
            <select
              id="qProduct"
              value={s.product}
              onChange={(e) => set({ product: e.target.value as ProductId })}
              className={fieldBase}
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Step>

          <Step n={2} title="Capacity">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-40 flex-1">
                <label htmlFor="qCap" className={fieldLabel}>
                  Required capacity
                </label>
                <input
                  ref={capRef}
                  id="qCap"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 20"
                  value={s.capacity}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9.]/g, "");
                    if (!startedRef.current && Number.parseFloat(v) > 0) {
                      startedRef.current = true;
                      track({ name: "quote_started", product: productName });
                    }
                    set({ capacity: v, fromCalculator: null });
                  }}
                  className={fieldBase}
                />
              </div>
              <div>
                <span className={fieldLabel}>Unit</span>
                <div
                  role="group"
                  aria-label="Capacity unit"
                  className="inline-flex overflow-hidden rounded-xl border border-[#d6d9e0]"
                >
                  {(["KL", "TON"] as CapacityUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={s.unit === u}
                      onClick={() => set({ unit: u })}
                      className="h-12 cursor-pointer bg-white px-6 text-sm font-semibold aria-pressed:bg-brand aria-pressed:text-white"
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {s.unit === "TON" ? (
              <div className="mt-3">
                <label htmlFor="qDensity" className={fieldLabel}>
                  Liquid density (tonnes per KL)
                </label>
                <input
                  id="qDensity"
                  type="text"
                  inputMode="decimal"
                  placeholder={`default ${QUOTE_CFG.density[s.product]} t/KL`}
                  value={s.density ?? ""}
                  onChange={(e) => {
                    const v = Number.parseFloat(e.target.value);
                    set({ density: v > 0 ? v : null });
                  }}
                  className={fieldBase}
                />
              </div>
            ) : null}
            <Link
              href="/calculator"
              className="mt-3 inline-block text-sm font-semibold text-brand underline-offset-4 hover:underline"
            >
              I don’t know the capacity. Calculate now! →
            </Link>
            {s.fromCalculator ? (
              <p className="mt-3 rounded-xl border border-[#efe2b0] bg-[#faf6e8] px-3.5 py-2.5 text-[13px]">
                Imported from your calculator: {s.fromCalculator}
              </p>
            ) : null}
            {tooSmall ? (
              <p role="alert" className="mt-3 text-[13px] font-medium text-[#b42318]">
                This capacity is too small for the standard cross-section. Use the
                calculator for a custom size.
              </p>
            ) : null}
          </Step>

          <Step n={3} title="Material">
            <div role="radiogroup" aria-label="Material" className="flex flex-wrap gap-2.5">
              {MATERIALS.map((m) => (
                <label key={m.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="material"
                    value={m.id}
                    checked={s.material === m.id}
                    onChange={() => set({ material: m.id as MaterialId })}
                    className="peer sr-only"
                  />
                  <span className="inline-block rounded-full border border-[#d6d9e0] bg-white px-[18px] py-2.5 text-sm font-medium peer-checked:border-transparent peer-checked:bg-linear-to-br peer-checked:from-brand peer-checked:to-brand-light peer-checked:text-white peer-focus-visible:ring-3 peer-focus-visible:ring-gold/60">
                    {m.name}
                  </span>
                </label>
              ))}
            </div>
          </Step>

          <Step n={5} title="Size and construction (auto-calculated)">
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                ["Width (max 2400)", size ? `${size.W} mm` : "—"],
                ["Height (max 1830)", size ? `${size.H} mm` : "—"],
                ["Length", size ? `${fmt(Math.round(size.L), 0)} mm` : "—"],
                ["Dish ends", size ? `${size.dishEnds} × ${size.emboss} mm emboss` : "—"],
                ["Baffles", litres ? `${baf.plates} plates · ${baf.sections} sections` : "—"],
                ["Per section", litres ? `${fmt(Math.round(baf.eachL), 0)} L each` : "—"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-[#f7f5fb] p-3">
                  <dt className="text-[11px] text-[#6b7280]">{k}</dt>
                  <dd className="text-base font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2.5 text-xs text-[#6b7280]">
              Uses the same Spell profile, dish-end and baffle rules as the
              calculator. Estimate for quoting only.
            </p>
          </Step>
        </div>

        <aside className="grid gap-5 lg:sticky lg:top-24">
          <section className={card}>
            <h2 className="mb-3.5 text-[17px] font-bold">Your quote</h2>
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
              {[
                ["Product", productName],
                ["Capacity", kl ? `${fmt(kl, 2)} KL` : "—"],
                ["Material", materialName],
                ["Accessories", `${s.accessories.length} of ${ACCESSORIES.length} selected`],
                ["Subtotal", money(price?.subtotal)],
                ["GST 18%", money(price?.gst)],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-[#6b7280]">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3.5 flex items-center justify-between rounded-2xl bg-linear-to-br from-brand to-brand-light p-4 text-white">
              <span>Grand total</span>
              <strong className="text-[22px]">{money(price?.total)}</strong>
            </div>
            <p className="mt-2 text-[11px] text-[#6b7280]">
              {price
                ? "Indicative price. Final quote is confirmed by HH FABTECH."
                : "Rate card not loaded yet. Amounts shown as X until pricing is added."}
            </p>
          </section>

          <section className={card}>
            <h2 className="mb-2 text-[17px] font-bold">Estimated delivery</h2>
            <strong className="block text-lg">
              {delivery
                ? delivery.date.toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </strong>
            {delivery ? (
              <p className="mt-1 mb-3 text-xs text-[#6b7280]">
                {delivery.workingDays} working days
                {delivery.peak ? " (includes peak-season allowance)" : ""}. Estimate
                only.
              </p>
            ) : null}
            <DeliveryCalendar deliveryDate={delivery?.date} />
          </section>

          <div className="grid gap-2">
            <button
              type="button"
              onClick={sendInquiry}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-br from-brand to-brand-light px-7 text-[15px] font-semibold text-white shadow-[0_8px_22px_rgb(61_29_107/0.35)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:ring-3 focus-visible:ring-gold/70 focus-visible:outline-none"
            >
              Send this quote as inquiry
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </button>
            <p role="alert" className="min-h-[18px] text-center text-[13px] font-medium text-[#b42318]">
              {msg}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
