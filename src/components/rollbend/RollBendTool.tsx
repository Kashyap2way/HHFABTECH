"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useId, useMemo, useState } from "react";
import { evalExpr, fmt } from "@/lib/calculator/units";
import {
  calcRollBend,
  DEFAULTS,
  MATERIALS,
  type MaterialId,
  MM_PER_FT,
  type RadiusType,
  type RollBendInput,
  toMm,
  WIDTH_TABLE_FT,
  type WidthUnit,
} from "@/lib/rollbend/core";
import { cn } from "@/lib/utils";
import type { FormulaItem } from "./RollBendFormulas";
import { BendStage, type StageMachine, type StageStep } from "./BendStage";

const RollBendFormulas = dynamic(() => import("./RollBendFormulas"), {
  ssr: false,
  loading: () => <p className="font-mono text-sm text-[#9b94cc]">loading formulas…</p>,
});

/* ---------- dark glass styling ---------- */
export const glass =
  "relative rounded-[1.75rem] border border-white/10 bg-white/[0.05] shadow-[0_1px_0_rgb(255_255_255/0.1)_inset,0_30px_70px_-30px_rgb(0_0_0/0.8)] backdrop-blur-2xl backdrop-saturate-150";
export const inputCls =
  "h-12 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 font-mono text-base text-white tabular-nums outline-none backdrop-blur transition placeholder:text-white/30 focus-visible:border-[#8f7dff] focus-visible:bg-black/60 focus-visible:ring-4 focus-visible:ring-[#7c5cff]/25 md:text-sm [color-scheme:dark]";

export function Label({ id, label, unit }: { id: string; label: string; unit?: string }) {
  return (
    <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-[12.5px] font-semibold text-[#d5d0f5]">
      <span>{label}</span>
      {unit ? <span className="font-mono text-[11px] font-medium text-[#8f7dff]">{unit}</span> : null}
    </label>
  );
}

export function Field({
  label,
  unit = "mm",
  value,
  onChange,
  hint,
  invalid,
  right,
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  invalid?: boolean;
  right?: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <Label id={id} label={label} unit={right ? undefined : unit} />
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputCls, invalid && "border-[#ff6b6b]")}
        />
        {right}
      </div>
      {hint ? <p className="mt-1 text-[11.5px] leading-snug text-[#8a84b8]">{hint}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-[12.5px] font-semibold text-[#d5d0f5]">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex rounded-full border border-white/10 bg-black/40 p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className="h-9 flex-1 cursor-pointer rounded-full px-3 text-[13px] font-semibold text-[#9b94cc] transition aria-checked:bg-white/15 aria-checked:text-white aria-checked:shadow-[0_0_0_1px_rgb(255_255_255/0.18)_inset]"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const TABS = ["Job", "Material", "Machine"] as const;
type Tab = (typeof TABS)[number];

type Raw = {
  radius: string;
  radiusType: RadiusType;
  thickness: string;
  width: string;
  widthUnit: WidthUnit;
  material: MaterialId;
  E: string;
  Y: string;
  nu: string;
  tuning: string;
  bottomDia: string;
  topDia: string;
  pcd: string;
  hMax: string;
  hMin: string;
  readingAtMax: string;
  widthCal: string;
  widthRefFt: string;
};

const initial = (): Raw => ({
  radius: String(DEFAULTS.radius),
  radiusType: "inner",
  thickness: String(DEFAULTS.thickness),
  width: "4",
  widthUnit: "ft",
  material: "ms250",
  E: String(DEFAULTS.E),
  Y: String(DEFAULTS.Y),
  nu: String(DEFAULTS.nu),
  tuning: "1",
  bottomDia: String(DEFAULTS.bottomDia),
  topDia: String(DEFAULTS.topDia),
  pcd: String(DEFAULTS.pcd),
  hMax: String(DEFAULTS.hMax),
  hMin: String(DEFAULTS.hMin),
  readingAtMax: String(DEFAULTS.readingAtMax),
  widthCal: String(DEFAULTS.widthCalPerFt),
  widthRefFt: "4",
});

const n = (s: string) => evalExpr(s);
const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "?");

export function RollBendTool() {
  const [raw, setRaw] = useState<Raw>(initial);
  const [tab, setTab] = useState<Tab>("Job");
  const set = <K extends keyof Raw>(k: K, v: Raw[K]) => setRaw((r) => ({ ...r, [k]: v }));
  const matId = useId();
  const unitId = useId();

  const pickMaterial = (id: MaterialId) => {
    const m = MATERIALS.find((x) => x.id === id);
    setRaw((r) =>
      m && id !== "custom" ? { ...r, material: id, E: String(m.E), Y: String(m.Y), nu: String(m.nu) } : { ...r, material: id },
    );
  };

  const input: RollBendInput = useMemo(
    () => ({
      radius: n(raw.radius),
      radiusType: raw.radiusType,
      thickness: n(raw.thickness),
      width: toMm(n(raw.width), raw.widthUnit),
      E: n(raw.E),
      Y: n(raw.Y),
      nu: n(raw.nu),
      springbackTuning: n(raw.tuning),
      bottomDia: n(raw.bottomDia),
      topDia: n(raw.topDia),
      pcd: n(raw.pcd),
      hMax: n(raw.hMax),
      hMin: n(raw.hMin),
      readingAtMax: n(raw.readingAtMax),
      widthCalPerFt: n(raw.widthCal) || 0,
      widthRefMm: (n(raw.widthRefFt) || 0) * MM_PER_FT,
    }),
    [raw],
  );
  const bad = (k: keyof Raw) => Number.isNaN(n(String(raw[k])));
  const r = useMemo(() => calcRollBend(input), [input]);

  const machine = useMemo<StageMachine>(
    () => ({
      rb: input.bottomDia / 2 || 60,
      rt: input.topDia / 2 || 75,
      pcd: input.pcd || 260,
      hMax: input.hMax || 250,
      hMin: input.hMin || 55,
      t: input.thickness > 0 ? input.thickness : 6,
    }),
    [input.bottomDia, input.topDia, input.pcd, input.hMax, input.hMin, input.thickness],
  );
  /** One steady bend: a sample of sheet long enough to see the curl form. */
  const demo = useMemo(() => {
    const Rf = r.ok ? r.RfNeutral : 1e6;
    const total = Math.max(900, Math.min(2800, 2 * Math.PI * Rf));
    const step: StageStep = {
      startMm: 0,
      endMm: total,
      RfNeutral: Rf,
      hDraw: r.ok ? r.hIdeal : machine.hMax,
      h: r.ok ? r.h : machine.hMax,
      reading: r.ok ? r.reading : input.readingAtMax,
      status: "roll",
      label: r.ok ? `Final inside radius ${fmt(r.RfInner, 0)} mm` : "Enter job values",
    };
    return { steps: [step], total };
  }, [r, machine.hMax, input.readingAtMax]);

  const widthRows = useMemo(
    () => WIDTH_TABLE_FT.map((ft) => ({ ft, res: calcRollBend({ ...input, width: ft * MM_PER_FT }) })),
    [input],
  );

  const items = useMemo<FormulaItem[]>(() => {
    const t = input.thickness;
    const out: FormulaItem[] = [
      {
        step: "Step 01",
        title: "Final radius at the neutral axis",
        tex: "R_f \\;=\\; R_{in} + \\tfrac{t}{2} \\;=\\; R_{out} - \\tfrac{t}{2}",
        note: "Whatever radius your drawing gives, springback theory works at mid-thickness.",
        live: r.ok ? `R_f = ${f(r.RfNeutral, 1)}\\ \\text{mm}` : undefined,
      },
      {
        step: "Step 02",
        title: "Wide plate: plane-strain constants",
        tex: "E' = \\frac{E}{1-\\nu^{2}},\\qquad Y' = \\frac{2}{\\sqrt{3}}\\,Y\\qquad (w \\ge 8t)",
        note: "A plate far wider than it is thick cannot contract sideways, so it behaves stiffer and stronger than a narrow strip.",
        live: r.ok ? `E' = ${f(r.Eeff, 0)}\\ \\text{N/mm}^2,\\quad Y' = ${f(r.Yeff, 1)}\\ \\text{N/mm}^2` : undefined,
      },
      {
        step: "Step 03",
        title: "Springback (Kalpakjian)",
        tex: "\\frac{R_L}{R_f} = 4x^{3} - 3x + 1,\\qquad x = \\frac{R_L\\,Y'}{E'\\,t}",
        note: "R_L is the radius you must roll to before release. The tool solves this for R_L, then applies your springback tuning factor to the correction.",
        live: r.ok ? `x = ${f(r.x, 4)},\\quad \\frac{R_L}{R_f} = ${f(r.ratio, 3)}\\ \\Rightarrow\\ R_L = ${f(r.RLoadedNeutral, 1)}\\ \\text{mm}` : undefined,
      },
      {
        step: "Step 04",
        title: "Rolled inside radius",
        tex: "R_{L,in} = R_L - \\tfrac{t}{2}",
        note: "The top roller touches the inner face, the bottom rollers touch the outer face.",
        live: r.ok ? `R_{L,in} = ${f(r.RLoadedInner, 1)}\\ \\text{mm}` : undefined,
      },
      {
        step: "Step 05",
        title: "Roller geometry: centre-to-centre height",
        tex: "h_0 = \\sqrt{\\left(R_{L,in} + t + r_b\\right)^{2} - \\left(\\tfrac{P}{2}\\right)^{2}} \\;-\\; R_{L,in} + r_t",
        note: "Bottom roller centres are P apart. h is the height of the top roller centre above the line through them.",
        live: r.ok
          ? `h_0 = \\sqrt{(${f(r.RLoadedInner, 1)}+${f(t, 1)}+${f(input.bottomDia / 2, 0)})^{2}-${f(input.pcd / 2, 0)}^{2}} - ${f(r.RLoadedInner, 1)} + ${f(input.topDia / 2, 0)} = ${f(r.hIdeal, 2)}\\ \\text{mm}`
          : undefined,
      },
      {
        step: "Step 06",
        title: "Width and machine deflection",
        tex: "\\Delta_w = c\\,\\frac{w-w_0}{304.8}\\cdot\\frac{Y\\,t^{2}}{250\\cdot 6^{2}},\\qquad h = h_0 - \\Delta_w",
        note: "Bending force scales with width × yield × thickness². Rollers and frame deflect with it, so wider plate needs the top roller lower. c is calibrated on your machine.",
        live: r.ok ? `\\Delta_w = ${f(r.widthShift, 2)}\\ \\text{mm},\\quad h = ${f(r.h, 2)}\\ \\text{mm}` : undefined,
      },
      {
        step: "Step 07",
        title: "Offset height reading",
        tex: "U = U_0 + \\left(h_{max} - h\\right),\\qquad h_{min} \\le h \\le h_{max}",
        note: "The scale reads U_0 at the highest position and rises as the top roller goes down.",
        live: r.ok ? `U = ${f(input.readingAtMax, 0)} + (${f(input.hMax, 0)} - ${f(r.h, 2)}) = ${f(r.reading, 1)}\\ \\text{mm}` : undefined,
      },
    ];
    return out;
  }, [input, r]);

  const panel = (t: Tab, children: ReactNode) =>
    tab === t ? (
      <div role="tabpanel" aria-label={t} className="grid gap-4">
        {children}
      </div>
    ) : null;

  const unitSelect = (
    <select
      id={unitId}
      aria-label="Width unit"
      value={raw.widthUnit}
      onChange={(e) => {
        const to = e.target.value as WidthUnit;
        const mm = toMm(n(raw.width) || 0, raw.widthUnit);
        const div = to === "ft" ? MM_PER_FT : to === "in" ? 25.4 : 1;
        setRaw((x) => ({ ...x, widthUnit: to, width: mm ? String(Number((mm / div).toFixed(2))) : x.width }));
      }}
      className={cn(inputCls, "w-24 shrink-0 px-2")}
    >
      <option value="ft">ft</option>
      <option value="in">in</option>
      <option value="mm">mm</option>
    </select>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* controls */}
      <section aria-label="Inputs" className={cn(glass, "p-4 sm:p-6")}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[1.75rem]">
          <div className="absolute -top-20 -left-16 size-64 rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.35),transparent_70%)] blur-2xl" />
        </div>
        <div role="tablist" aria-label="Input groups" className="sticky top-20 z-10 mb-5 flex rounded-full border border-white/10 bg-black/50 p-1 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.9)] backdrop-blur-xl">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className="h-10 flex-1 cursor-pointer rounded-full px-2 text-[13px] font-semibold text-[#9b94cc] transition aria-selected:bg-linear-to-r aria-selected:from-[#7c5cff] aria-selected:to-[#2f8bff] aria-selected:text-white aria-selected:shadow-[0_6px_22px_rgb(79_70_229/0.55)] sm:text-sm"
            >
              {t}
            </button>
          ))}
        </div>

        {panel("Job", (
          <>
            <Segmented<RadiusType>
              label="Radius I enter is the"
              value={raw.radiusType}
              onChange={(v) => set("radiusType", v)}
              options={[
                { value: "inner", label: "Inside" },
                { value: "neutral", label: "Neutral" },
                { value: "outer", label: "Outside" },
              ]}
            />
            <Field label="Final radius needed" value={raw.radius} onChange={(v) => set("radius", v)} invalid={bad("radius")} hint="The radius you want after the plate is released." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sheet thickness" value={raw.thickness} onChange={(v) => set("thickness", v)} invalid={bad("thickness")} />
              <Field label="Sheet width" unit="" value={raw.width} onChange={(v) => set("width", v)} invalid={bad("width")} right={unitSelect} hint="Along the roller axis" />
            </div>
          </>
        ))}

        {panel("Material", (
          <>
            <div>
              <Label id={matId} label="Material" />
              <select id={matId} value={raw.material} onChange={(e) => pickMaterial(e.target.value as MaterialId)} className={inputCls}>
                {MATERIALS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Yield stress Y" unit="N/mm²" value={raw.Y} onChange={(v) => setRaw((x) => ({ ...x, Y: v, material: "custom" }))} invalid={bad("Y")} hint="Typical minimum. Use your mill certificate for accuracy." />
              <Field label="Young's modulus E" unit="N/mm²" value={raw.E} onChange={(v) => setRaw((x) => ({ ...x, E: v, material: "custom" }))} invalid={bad("E")} />
              <Field label="Poisson's ratio ν" unit="" value={raw.nu} onChange={(v) => setRaw((x) => ({ ...x, nu: v, material: "custom" }))} invalid={bad("nu")} />
              <Field label="Springback tuning" unit="× theory" value={raw.tuning} onChange={(v) => set("tuning", v)} invalid={bad("tuning")} hint="1.00 = theory. Raise it if trials open up more than predicted." />
            </div>
          </>
        ))}

        {panel("Machine", (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Bottom roller diameter" value={raw.bottomDia} onChange={(v) => set("bottomDia", v)} invalid={bad("bottomDia")} hint="Both driven rollers" />
              <Field label="Top roller diameter" value={raw.topDia} onChange={(v) => set("topDia", v)} invalid={bad("topDia")} hint="Free, moves vertically" />
              <Field label="Bottom roller PCD" value={raw.pcd} onChange={(v) => set("pcd", v)} invalid={bad("pcd")} hint="Centre to centre" />
              <Field label="Scale reading at top" value={raw.readingAtMax} onChange={(v) => set("readingAtMax", v)} invalid={bad("readingAtMax")} hint="At the highest position" />
              <Field label="Highest position (c-c)" value={raw.hMax} onChange={(v) => set("hMax", v)} invalid={bad("hMax")} />
              <Field label="Lowest position (c-c)" value={raw.hMin} onChange={(v) => set("hMin", v)} invalid={bad("hMin")} />
              <Field label="Width correction c" unit="mm / ft" value={raw.widthCal} onChange={(v) => set("widthCal", v)} invalid={bad("widthCal")} hint="Extra offset per extra foot of width" />
              <Field label="Calibrated at width" unit="ft" value={raw.widthRefFt} onChange={(v) => set("widthRefFt", v)} invalid={bad("widthRefFt")} hint="Width the machine was set up on" />
            </div>
            <button
              type="button"
              onClick={() => setRaw((x) => ({ ...initial(), radius: x.radius, radiusType: x.radiusType, thickness: x.thickness, width: x.width, widthUnit: x.widthUnit, material: x.material, E: x.E, Y: x.Y, nu: x.nu, tuning: x.tuning }))}
              className="h-10 cursor-pointer self-start rounded-full border border-white/15 bg-white/10 px-5 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Reset machine to defaults
            </button>
          </>
        ))}
      </section>

      {/* result + animation */}
      <div className="grid gap-6">
        <section aria-label="Result" data-on-dark className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/15 bg-linear-to-br from-[#1b1147] via-[#2a1a78] to-[#0f3f8f] p-6 shadow-[0_1px_0_rgb(255_255_255/0.18)_inset,0_40px_90px_-30px_rgb(79_70_229/0.7)] sm:p-8">
          <div aria-hidden="true" className="absolute -top-24 -right-12 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgb(167_139_250/0.55),transparent_65%)] blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-10 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgb(56_189_248/0.45),transparent_65%)] blur-2xl" />
          {r.ok ? (
            <>
              <p className="font-mono text-xs tracking-[0.22em] text-[#c4b8ff] uppercase">Offset height reading</p>
              <p className="mt-1 flex items-baseline gap-2" aria-live="polite">
                <span className="bg-linear-to-b from-white to-[#b7c9ff] bg-clip-text font-mono text-6xl font-bold tracking-tight text-transparent tabular-nums sm:text-7xl">
                  {fmt(r.reading, 1)}
                </span>
                <span className="font-mono text-xl text-white/70">mm</span>
              </p>
              <p className="mt-1 font-mono text-xs text-white/60">scale range {fmt(input.readingAtMax, 0)} to {fmt(r.readingMax, 0)} mm</p>
              <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {[
                  ["Top roller c-c height", `${fmt(r.h, 1)} mm`],
                  ["Travel from top", `${fmt(r.travel, 1)} mm`],
                  ["Roll inside radius to", `${fmt(r.RLoadedInner, 1)} mm`],
                  ["Springback (R_L / R_f)", fmt(r.ratio, 3)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-white/15 bg-white/[0.08] p-3 backdrop-blur-md">
                    <dt className="text-[11px] text-white/65">{k}</dt>
                    <dd className="font-mono text-base font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              {r.notes.length ? (
                <ul className="mt-4 grid gap-1.5 text-[13px] text-[#ffd9a8]">
                  {r.notes.map((m) => (
                    <li key={m}>⚠ {m}</li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : (
            <p role="alert" className="text-base leading-relaxed text-white/90">
              {r.error}
            </p>
          )}
        </section>

        <section aria-label="Machine animation" className={cn(glass, "overflow-hidden p-4 sm:p-5")}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] bg-[size:28px_28px]" />
          <BendStage
            className="relative"
            steps={demo.steps}
            totalMm={demo.total}
            machine={machine}
            defaultView="close"
          />
        </section>
      </div>

      {/* width table */}
      <section aria-labelledby="rb-width" className={cn(glass, "p-5 sm:p-7 lg:col-span-2")}>
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">Width effect</p>
        <h2 id="rb-width" className="mt-1 text-xl font-semibold text-white">
          Same job, different sheet widths
        </h2>
        <p className="mt-1 text-sm text-[#b9b4dd]">
          Springback is the same for every width listed (all are plane strain). The change comes from the width correction c = {fmt(input.widthCalPerFt, 2)} mm per foot.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-black/30">
          <table className="w-full min-w-[460px] font-mono text-sm tabular-nums">
            <thead>
              <tr className="bg-white/[0.06] text-left text-[11px] tracking-wider text-[#9b94cc] uppercase">
                <th className="px-4 py-3">Width</th>
                <th className="px-4 py-3">Width shift</th>
                <th className="px-4 py-3">c-c height</th>
                <th className="px-4 py-3">Offset reading</th>
              </tr>
            </thead>
            <tbody>
              {widthRows.map(({ ft, res }) => (
                <tr key={ft} className="border-t border-white/10 text-white/90">
                  <td className="px-4 py-2.5 font-semibold">{ft} ft <span className="text-[#8a84b8]">({fmt(ft * MM_PER_FT, 0)} mm)</span></td>
                  <td className="px-4 py-2.5">{res.ok ? `${res.widthShift >= 0 ? "−" : "+"}${fmt(Math.abs(res.widthShift), 2)} mm` : "—"}</td>
                  <td className="px-4 py-2.5">{res.ok ? `${fmt(res.h, 1)} mm` : "—"}</td>
                  <td className="px-4 py-2.5 font-bold text-[#a5b4ff]">{res.ok ? `${fmt(res.reading, 1)} mm` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* formulas */}
      <section aria-labelledby="rb-formulas" className="lg:col-span-2">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">Derivation</p>
        <h2 id="rb-formulas" className="mt-1 text-2xl font-semibold text-white">
          The formulas, with your numbers
        </h2>
        <p className="mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-[#b9b4dd]">
          R<sub>f</sub> final radius · R<sub>L</sub> rolled radius · t thickness · w width · Y yield · E modulus · ν Poisson ratio · r<sub>b</sub>, r<sub>t</sub> bottom and top roller radius · P bottom roller PCD · h top roller c-c height · U scale reading.
        </p>
        <RollBendFormulas items={items} />
      </section>
    </div>
  );
}
