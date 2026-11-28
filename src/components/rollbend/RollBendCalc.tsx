"use client";

import {
  ChevronDownIcon,
  ChevronUpIcon,
  InfoIcon,
  RotateCcwIcon,
  SettingsIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Container } from "@/components/sections/Container";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_MACHINE,
  type MachineConfig,
  buildOffsetTable,
  calcOffsetForRadius,
  minAchievableRadius,
  tangentGauge,
} from "@/lib/rollbend/math";
import { cn } from "@/lib/utils";
import { RollBendSvg } from "./RollBendSvg";

/* ── helpers ───────────────────────────────────────────────── */

function parsePos(v: string): number | null {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function fmt(n: number, dec = 1) {
  return n.toFixed(dec);
}

/* ── FieldRow ─────────────────────────────────────────────── */

function FieldRow({
  label,
  unit,
  value,
  onChange,
  hint,
  error,
  id,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[13px] font-semibold text-[#150f26]">
        {label}
      </label>
      {hint && <p className="text-[11px] text-[#667085]">{hint}</p>}
      <div
        className={cn(
          "flex h-11 items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:ring-2 focus-within:ring-brand/30",
          error
            ? "border-red-400 focus-within:ring-red-300"
            : "border-[#d0d5dd]",
        )}
      >
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-[#150f26] outline-none placeholder:text-[#98a2b3]"
          placeholder="e.g. 500"
        />
        <span className="shrink-0 border-l border-[#e4e7ec] bg-[#f9fafb] px-3 py-2 text-xs font-semibold text-[#667085]">
          {unit}
        </span>
      </div>
      {error && (
        <p className="text-[11px] font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}

/* ── MachineEditor ────────────────────────────────────────── */

function MachineEditor({
  cfg,
  onChange,
}: {
  cfg: MachineConfig;
  onChange: (c: MachineConfig) => void;
}) {
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState<Record<keyof MachineConfig, string>>({
    D_b: String(cfg.D_b),
    D_t: String(cfg.D_t),
    C_bb: String(cfg.C_bb),
    C_vert_max: String(cfg.C_vert_max),
    H_ref: String(cfg.H_ref),
  });

  const apply = () => {
    const D_b = parseFloat(local.D_b);
    const D_t = parseFloat(local.D_t);
    const C_bb = parseFloat(local.C_bb);
    const C_vert_max = parseFloat(local.C_vert_max);
    const H_ref = parseFloat(local.H_ref);
    if (
      [D_b, D_t, C_bb, C_vert_max, H_ref].some(
        (n) => !Number.isFinite(n) || n <= 0,
      )
    )
      return;
    onChange({ D_b, D_t, C_bb, C_vert_max, H_ref });
    setOpen(false);
  };

  const set = (k: keyof MachineConfig) => (v: string) =>
    setLocal((p) => ({ ...p, [k]: v }));

  return (
    <div className="rounded-2xl border border-[#e4e7ec] bg-[#fcfaff]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
          <SettingsIcon className="size-4" />
        </span>
        <span className="flex-1">
          <span className="block text-[14px] font-semibold text-[#150f26]">
            Machine configuration
          </span>
          <span className="block text-[12px] text-[#667085]">
            Roller diameters · PCD · reference height &amp; gauge offset
          </span>
        </span>
        {open ? (
          <ChevronUpIcon className="size-4 text-[#667085]" />
        ) : (
          <ChevronDownIcon className="size-4 text-[#667085]" />
        )}
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-400 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
            <FieldRow
              id="cfg-db"
              label="Bottom roller diameter"
              unit="mm"
              value={local.D_b}
              onChange={set("D_b")}
              hint="Both bottom rollers — equal diameter"
            />
            <FieldRow
              id="cfg-dt"
              label="Top roller diameter"
              unit="mm"
              value={local.D_t}
              onChange={set("D_t")}
              hint="Adjustable upper roller"
            />
            <FieldRow
              id="cfg-cbb"
              label="Bottom roller PCD"
              unit="mm"
              value={local.C_bb}
              onChange={set("C_bb")}
              hint="Centre-to-centre of the two bottom rollers"
            />
            <FieldRow
              id="cfg-cv"
              label="Reference height (C_vert_max)"
              unit="mm"
              value={local.C_vert_max}
              onChange={set("C_vert_max")}
              hint="Top-roller centre to bottom-roller centreline at highest position"
            />
            <FieldRow
              id="cfg-href"
              label="Reference gauge reading"
              unit="mm"
              value={local.H_ref}
              onChange={set("H_ref")}
              hint="Gauge reading when roller is at its highest position"
            />
          </div>
          {/* Convention note */}
          <div className="mx-5 mb-5 flex gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-blue-500" />
            <p className="text-[12px] leading-relaxed text-blue-700">
              <strong>Gauge convention:</strong> The gauge reads{" "}
              <strong>{local.H_ref} mm</strong> when the top roller is at its
              highest. As the roller is <em>pressed down</em>, the reading{" "}
              <em>increases</em> from that value. At the tangent point (rollers
              just touching the sheet) the gauge will read approximately{" "}
              <strong>
                {local.C_vert_max && local.H_ref && local.D_t && local.D_b
                  ? (
                      parseFloat(local.H_ref) +
                      parseFloat(local.C_vert_max) -
                      parseFloat(local.D_t) / 2 -
                      parseFloat(local.D_b) / 2
                    ).toFixed(0)
                  : "—"}{" "}
                mm
              </strong>
              . Beyond that, the roller bends the sheet.
            </p>
          </div>
          <div className="flex gap-3 px-5 pb-5">
            <Button
              type="button"
              onClick={apply}
              className="rounded-full bg-brand px-5 text-sm text-white hover:bg-brand-light"
              size="sm"
            >
              Apply
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const d = DEFAULT_MACHINE;
                setLocal({
                  D_b: String(d.D_b),
                  D_t: String(d.D_t),
                  C_bb: String(d.C_bb),
                  C_vert_max: String(d.C_vert_max),
                  H_ref: String(d.H_ref),
                });
                onChange(DEFAULT_MACHINE);
                setOpen(false);
              }}
              className="rounded-full text-sm text-[#667085]"
            >
              Reset defaults
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── ResultCard ───────────────────────────────────────────── */

function ResultCard({
  result,
  t,
  cfg,
}: {
  result: ReturnType<typeof calcOffsetForRadius>;
  t: number;
  cfg: MachineConfig;
}) {
  const touchGauge = tangentGauge(t, cfg);

  if (!result.feasible) {
    return (
      <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
        <TriangleAlertIcon className="mt-0.5 size-5 shrink-0 text-red-500" />
        <div>
          <p className="text-sm font-semibold text-red-700">
            Not achievable with this machine
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-red-600">
            {result.note}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rb-result-card overflow-hidden rounded-2xl bg-[#150f26]">
      <div className="h-1 bg-gradient-to-r from-[#f4b400] via-[#c89d2a] to-[#43236f]" />
      <div className="p-5 sm:p-6">
        <p className="text-[11px] font-extrabold tracking-[0.18em] text-gold uppercase">
          Set gauge to
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-5xl font-bold tabular-nums text-white">
            {fmt(result.gauge, 1)}
          </span>
          <span className="text-xl font-semibold text-[#d7b65d]">mm</span>
        </div>
        <p className="mt-1 text-[13px] text-white/60">
          Gauge reads{" "}
          <span className="font-semibold text-white/80">
            {fmt(touchGauge, 0)} mm
          </span>{" "}
          when roller just touches the {t} mm sheet (zero bend) —&nbsp;press
          further to this value to achieve the target radius.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Inside radius",
              val: `${fmt(result.R_inside, 1)} mm`,
              hi: false,
            },
            {
              label: "Neutral-axis R",
              val: `${fmt(result.R_neutral, 1)} mm`,
              hi: false,
            },
            {
              label: "Displacement",
              val: `${fmt(result.displacement, 1)} mm`,
              hi: false,
            },
            {
              label: "Vert. sep. V",
              val: `${fmt(result.V, 1)} mm`,
              hi: false,
            },
          ].map(({ label, val }) => (
            <div
              key={label}
              className="rounded-xl bg-white/[0.06] px-3 py-2.5 text-center"
            >
              <p className="text-[10px] font-semibold tracking-wide text-white/50 uppercase">
                {label}
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">{val}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── OffsetTable ──────────────────────────────────────────── */

function OffsetTable({ t, cfg }: { t: number; cfg: MachineConfig }) {
  const rows = useMemo(() => {
    const minR = Math.max(
      50,
      Math.ceil(minAchievableRadius(cfg, t) / 50) * 50,
    );
    return buildOffsetTable(minR, minR + 2500, 100, t, cfg)
      .filter((r) => r.feasible)
      .slice(0, 25);
  }, [t, cfg]);

  if (rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#e4e7ec] bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#e4e7ec] bg-[#f9fafb]">
            {[
              "Inside radius (mm)",
              "Gauge reading (mm)",
              "Displacement (mm)",
              "Vert. sep. V (mm)",
            ].map((h, i) => (
              <th
                key={h}
                className={cn(
                  "px-4 py-3 text-left text-[12px] font-semibold tracking-wide text-[#667085] uppercase",
                  i > 1 && "hidden sm:table-cell",
                )}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.R_inside}
              className={cn(
                "border-b border-[#f2f4f7] transition-colors hover:bg-[#fbfaff]",
                i % 2 === 0 ? "bg-white" : "bg-[#fcfcfd]",
              )}
            >
              <td className="px-4 py-2.5 font-semibold text-brand">
                {fmt(r.R_inside, 0)}
              </td>
              <td className="px-4 py-2.5 font-bold text-[#150f26]">
                {fmt(r.gauge, 1)}
              </td>
              <td className="hidden px-4 py-2.5 text-[#667085] sm:table-cell">
                {fmt(r.displacement, 1)}
              </td>
              <td className="hidden px-4 py-2.5 text-[#667085] sm:table-cell">
                {fmt(r.V, 1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Main Calculator ──────────────────────────────────────── */

export function RollBendCalc() {
  const [cfg, setCfg] = useState<MachineConfig>(DEFAULT_MACHINE);
  const [radiusStr, setRadiusStr] = useState("");
  const [thickStr, setThickStr] = useState("");

  const radiusVal = parsePos(radiusStr);
  const thickVal = parsePos(thickStr);

  const radiusError =
    radiusStr && !radiusVal ? "Enter a positive number" : undefined;
  const thickError =
    thickStr && !thickVal ? "Enter a positive number" : undefined;

  const result = useMemo(() => {
    if (!radiusVal || !thickVal) return null;
    return calcOffsetForRadius(radiusVal, thickVal, cfg);
  }, [radiusVal, thickVal, cfg]);

  const reset = useCallback(() => {
    setRadiusStr("");
    setThickStr("");
  }, []);

  return (
    <div className="bg-[#f6f7fa] pb-16 md:pb-24">
      <Container className="relative z-[2] -mt-8 md:-mt-10">
        <div className="overflow-hidden rounded-3xl border border-[#111827]/[0.08] bg-white/[0.97] shadow-[0_24px_70px_rgb(16_24_40/0.12)]">

          {/* ── Step 01: Configure ── */}
          <div className="border-b border-[#eaecf0] p-5 sm:p-[30px]">
            <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.15em] text-gold-dark uppercase">
              01 / Configure
            </p>
            <h2 className="text-2xl font-bold leading-tight text-[#150f26]">
              Machine setup
            </h2>
            <p className="mt-1.5 text-[13px] text-[#667085]">
              Default values match the specified 3-roller pyramid machine. Edit
              any value to match your machine, then press Apply.
            </p>
            <div className="mt-5">
              <MachineEditor cfg={cfg} onChange={setCfg} />
            </div>
          </div>

          {/* ── Step 02: Inputs + SVG ── */}
          <section
            aria-labelledby="rb-workspace-title"
            className="grid lg:min-h-[520px] lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]"
          >
            {/* SVG column */}
            <div className="border-b border-[#eaecf0] bg-[radial-gradient(circle_at_50%_30%,rgb(255_255_255/0.98),rgb(246_248_251/0.94))] p-5 sm:p-[34px] lg:border-r lg:border-b-0">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                <RollBendSvg
                  cfg={cfg}
                  gauge={result?.gauge ?? null}
                  R_inside={result?.R_inside ?? null}
                  t={thickVal ?? 6}
                  feasible={result?.feasible ?? true}
                />
              </div>
            </div>

            {/* Input column */}
            <div className="bg-white p-5 sm:p-[34px]">
              <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.15em] text-gold-dark uppercase">
                02 / Bend parameters
              </p>
              <h2
                id="rb-workspace-title"
                className="text-xl font-bold text-[#150f26]"
              >
                Enter sheet &amp; bend details
              </h2>
              <p className="mt-1.5 mb-6 text-[13px] leading-relaxed text-[#667085]">
                Inside radius is the inner face of the finished bend. Sheet
                thickness is the nominal plate thickness.
              </p>

              <div className="grid gap-5">
                <FieldRow
                  id="rb-radius"
                  label="Desired inside radius"
                  unit="mm"
                  value={radiusStr}
                  onChange={setRadiusStr}
                  hint="Radius at the inner face of the bent sheet"
                  error={radiusError}
                />
                <FieldRow
                  id="rb-thick"
                  label="Sheet thickness"
                  unit="mm"
                  value={thickStr}
                  onChange={setThickStr}
                  hint="Nominal thickness of the sheet or plate"
                  error={thickError}
                />
              </div>

              {/* Sheet length note */}
              <div className="mt-4 flex gap-2 rounded-xl border border-brand/10 bg-[#fbfaff] px-4 py-3">
                <InfoIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                <div>
                  <p className="text-[12px] font-semibold text-brand">
                    Does sheet length affect the radius?
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[#667085]">
                    <strong>No.</strong> The same gauge reading produces the same
                    curvature regardless of sheet length. Length only determines
                    how many degrees of arc you get per pass. For a full cylinder
                    you need sheet length ≥ 2π × R_neutral (the circumference).
                  </p>
                </div>
              </div>

              {/* Springback tip */}
              <div className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <InfoIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-[12px] font-semibold text-amber-700">
                    Springback
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-amber-700/80">
                    Metals spring back after bending. Enter a smaller radius than
                    you need: mild steel −3–5%, stainless −5–10%, aluminium −3–6%.
                  </p>
                </div>
              </div>

              {/* Result */}
              <div className="mt-6">
                {result ? (
                  <ResultCard result={result} t={thickVal ?? 0} cfg={cfg} />
                ) : (
                  <div className="flex h-[120px] items-center justify-center rounded-2xl border border-dashed border-[#d0d5dd] bg-[#f9fafb] text-[13px] text-[#98a2b3]">
                    Enter radius &amp; thickness to calculate
                  </div>
                )}
              </div>

              <div className="mt-5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={reset}
                  className="rounded-full px-4 text-brand"
                >
                  <RotateCcwIcon className="size-3.5" aria-hidden="true" />
                  Reset
                </Button>
              </div>
            </div>
          </section>

          {/* ── Step 03: Reference table ── */}
          <section
            aria-labelledby="rb-table-title"
            className="border-t border-[#eaecf0] bg-[#fcfcfd] p-5 sm:p-[30px]"
          >
            <div className="mb-5">
              <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.15em] text-gold-dark uppercase">
                03 / Reference table
              </p>
              <h2
                id="rb-table-title"
                className="text-2xl font-bold leading-tight text-[#150f26]"
              >
                Gauge readings for a range of radii
              </h2>
              <p className="mt-1.5 text-[13px] text-[#667085]">
                Gauge readings increase as you press the roller down. Sheet
                thickness:{" "}
                <strong>{thickVal ? `${thickVal} mm` : "enter thickness above"}</strong>.
              </p>
            </div>

            {thickVal ? (
              <OffsetTable t={thickVal} cfg={cfg} />
            ) : (
              <div className="flex h-20 items-center justify-center rounded-2xl border border-dashed border-[#d0d5dd] bg-[#f9fafb] text-[13px] text-[#98a2b3]">
                Enter sheet thickness to generate the table
              </div>
            )}
          </section>
        </div>
      </Container>
    </div>
  );
}
