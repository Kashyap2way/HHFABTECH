"use client";

import { ArrowLeftIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fmt } from "@/lib/calculator/units";
import { DEFAULTS, MATERIALS, type MaterialId, MM_PER_FT, type RollBendInput, toMm, type WidthUnit } from "@/lib/rollbend/core";
import { buildPlan, type PlanShape } from "@/lib/rollbend/plan";
import { isBendUnlocked, loadPlanInput, lockBend, type StoredPlanInput } from "@/lib/rollbend/unlock";
import { evalExpr } from "@/lib/calculator/units";
import { cn } from "@/lib/utils";
import { BendPasswordForm } from "./BendPasswordForm";
import { BendStage, type StageMachine, useSeek } from "./BendStage";
import { Field, glass, inputCls, Label } from "./RollBendTool";

const n = (s: string) => evalExpr(s);

export function BendPlanView() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState<StoredPlanInput | null>(null);

  useEffect(() => {
    setUnlocked(isBendUnlocked());
    setInput(loadPlanInput());
    setReady(true);
  }, []);

  if (!ready) return <div className="h-64" aria-busy="true" />;

  if (!unlocked)
    return (
      <div className={cn(glass, "mx-auto max-w-md p-6 sm:p-8")}>
        <h2 className="mb-1 text-xl font-semibold text-white">Bend sheet plan</h2>
        <p className="mb-5 text-sm text-[#a8a2d4]">Enter the password to open the bend plan.</p>
        <BendPasswordForm onUnlocked={() => setUnlocked(true)} />
      </div>
    );

  if (!input)
    return (
      <div className={cn(glass, "mx-auto max-w-xl p-6 text-center sm:p-8")}>
        <h2 className="text-xl font-semibold text-white">No tank data yet</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#b9b4dd]">
          Enter the tank dimensions in the volume calculator, open Advanced options, set the sheet thickness under
          “Sheet length and corner marking”, then press <strong className="text-white">Bend sheet</strong>.
        </p>
        <Link
          href="/calculator"
          className="mt-5 inline-flex h-11 items-center rounded-full bg-linear-to-r from-[#7c5cff] to-[#2f8bff] px-7 text-sm font-semibold text-white"
        >
          Open the volume calculator
        </Link>
      </div>
    );

  return <Plan stored={input} onLock={() => { lockBend(); setUnlocked(false); }} />;
}

function Plan({ stored, onLock }: { stored: StoredPlanInput; onLock: () => void }) {
  const [thick, setThick] = useState(String(Number(stored.thicknessMm.toFixed(2))));
  const [width, setWidth] = useState("4");
  const [wUnit, setWUnit] = useState<WidthUnit>("ft");
  const [mat, setMat] = useState<MaterialId>("ms250");
  const [tuning, setTuning] = useState("1");
  const [showMachine, setShowMachine] = useState(false);
  const [mach, setMach] = useState({
    bottomDia: String(DEFAULTS.bottomDia),
    topDia: String(DEFAULTS.topDia),
    pcd: String(DEFAULTS.pcd),
    hMax: String(DEFAULTS.hMax),
    hMin: String(DEFAULTS.hMin),
    readingAtMax: String(DEFAULTS.readingAtMax),
    widthCal: String(DEFAULTS.widthCalPerFt),
    widthRefFt: "4",
  });
  const [active, setActive] = useState(0);
  const [seek, seekTo] = useSeek();
  const matId = "bend-mat";
  const unitId = "bend-wunit";

  const material = MATERIALS.find((m) => m.id === mat) ?? MATERIALS[0];
  const base: RollBendInput = useMemo(
    () => ({
      ...DEFAULTS,
      radius: 0,
      radiusType: "inner",
      thickness: n(thick),
      width: toMm(n(width), wUnit),
      E: material.E,
      Y: material.Y,
      nu: material.nu,
      springbackTuning: n(tuning),
      bottomDia: n(mach.bottomDia),
      topDia: n(mach.topDia),
      pcd: n(mach.pcd),
      hMax: n(mach.hMax),
      hMin: n(mach.hMin),
      readingAtMax: n(mach.readingAtMax),
      widthCalPerFt: n(mach.widthCal) || 0,
      widthRefMm: (n(mach.widthRefFt) || 0) * MM_PER_FT,
    }),
    [thick, width, wUnit, material, tuning, mach],
  );

  const plan = useMemo(
    () =>
      base.thickness > 0 && base.width > 0
        ? buildPlan(
            { shape: stored.shape as PlanShape, W: stored.W, H: stored.H, Rw: stored.Rw, Rh: stored.Rh, bend: stored.bend },
            base,
            stored.toolSheetMm,
          )
        : null,
    [base, stored],
  );

  const machine = useMemo<StageMachine>(
    () => ({
      rb: base.bottomDia / 2 || 60,
      rt: base.topDia / 2 || 75,
      pcd: base.pcd || 260,
      hMax: base.hMax || 250,
      hMin: base.hMin || 55,
      t: base.thickness > 0 ? base.thickness : 6,
    }),
    [base],
  );
  const onStep = useCallback((i: number) => setActive(i), []);

  const unitSel = (
    <select
      id={unitId}
      aria-label="Width unit"
      value={wUnit}
      onChange={(e) => {
        const to = e.target.value as WidthUnit;
        const mm = toMm(n(width) || 0, wUnit);
        const div = to === "ft" ? MM_PER_FT : to === "in" ? 25.4 : 1;
        setWUnit(to);
        if (mm) setWidth(String(Number((mm / div).toFixed(2))));
      }}
      className={cn(inputCls, "w-24 shrink-0 px-2")}
    >
      <option value="ft">ft</option>
      <option value="in">in</option>
      <option value="mm">mm</option>
    </select>
  );

  const shapeName = stored.shape === "spell" ? "Spell" : stored.shape === "circle" ? "Circle" : "Oval";
  const dimText =
    stored.shape === "circle"
      ? `Ø ${fmt(stored.H, 0)} mm`
      : `${fmt(stored.W, 0)} × ${fmt(stored.H, 0)} mm`;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/calculator" className="inline-flex items-center gap-2 text-sm font-semibold text-[#b9b4dd] hover:text-white">
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          Back to the volume calculator
        </Link>
        <button type="button" onClick={onLock} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20">
          <LockIcon aria-hidden="true" className="size-3.5" />
          Lock
        </button>
      </div>

      <section aria-label="Job" className={cn(glass, "p-5 sm:p-7")}>
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">Job from the volume calculator</p>
        <p className="mt-1 text-lg font-semibold text-white">
          {shapeName} tank · {dimText} · shell length {fmt(stored.L, 0)} mm
          {stored.shape === "spell" ? ` · corner radius ${fmt(stored.bend, 0)} mm` : ""}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Sheet thickness" value={thick} onChange={setThick} />
          <Field label="Sheet width" unit="" value={width} onChange={setWidth} right={unitSel} hint="Rolled along the roller axis" />
          <div>
            <Label id={matId} label="Material" />
            <select id={matId} value={mat} onChange={(e) => setMat(e.target.value as MaterialId)} className={inputCls}>
              {MATERIALS.filter((m) => m.id !== "custom").map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <Field label="Springback tuning" unit="× theory" value={tuning} onChange={setTuning} />
        </div>
        <button
          type="button"
          aria-expanded={showMachine}
          onClick={() => setShowMachine((v) => !v)}
          className="mt-5 cursor-pointer text-sm font-semibold text-[#8f7dff] underline-offset-4 hover:underline"
        >
          {showMachine ? "Hide machine settings" : "Machine settings (roller sizes, travel, width correction)"}
        </button>
        {showMachine ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Bottom roller diameter" value={mach.bottomDia} onChange={(v) => setMach((x) => ({ ...x, bottomDia: v }))} />
            <Field label="Top roller diameter" value={mach.topDia} onChange={(v) => setMach((x) => ({ ...x, topDia: v }))} />
            <Field label="Bottom roller PCD" value={mach.pcd} onChange={(v) => setMach((x) => ({ ...x, pcd: v }))} />
            <Field label="Scale reading at top" value={mach.readingAtMax} onChange={(v) => setMach((x) => ({ ...x, readingAtMax: v }))} />
            <Field label="Highest position (c-c)" value={mach.hMax} onChange={(v) => setMach((x) => ({ ...x, hMax: v }))} />
            <Field label="Lowest position (c-c)" value={mach.hMin} onChange={(v) => setMach((x) => ({ ...x, hMin: v }))} />
            <Field label="Width correction c" unit="mm / ft" value={mach.widthCal} onChange={(v) => setMach((x) => ({ ...x, widthCal: v }))} />
            <Field label="Calibrated at width" unit="ft" value={mach.widthRefFt} onChange={(v) => setMach((x) => ({ ...x, widthRefFt: v }))} />
          </div>
        ) : null}
      </section>

      {plan ? (
        <>
          <section aria-label="Bending animation" className={cn(glass, "p-4 sm:p-6")}>
            <BendStage
              steps={plan.steps}
              totalMm={plan.totalMm}
              machine={machine}
              defaultView="full"
              seek={seek}
              onStepChange={onStep}
              title="Forming animation"
            />
          </section>

          {plan.warnings.length ? (
            <ul className="grid gap-2 rounded-3xl border border-[#ffb36b]/30 bg-[#ffb36b]/[0.07] p-5 text-[14px] leading-relaxed text-[#ffd9a8]">
              {plan.warnings.map((w) => (
                <li key={w}>⚠ {w}</li>
              ))}
            </ul>
          ) : null}

          <section aria-labelledby="bp-steps" className={cn(glass, "p-5 sm:p-7")}>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">Step by step</p>
            <h2 id="bp-steps" className="mt-1 text-xl font-semibold text-white">
              Bend schedule · sheet {fmt(plan.totalMm, 0)} mm long
            </h2>
            <p className="mt-1 text-sm text-[#b9b4dd]">
              Distances run from the leading edge of the sheet along the neutral axis. Press a row to jump the animation to it.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-black/30">
              <table className="w-full min-w-[760px] font-mono text-sm tabular-nums">
                <thead>
                  <tr className="bg-white/[0.06] text-left text-[11px] tracking-wider text-[#9b94cc] uppercase">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Part</th>
                    <th className="px-3 py-3">From → to (mm)</th>
                    <th className="px-3 py-3">Feed (mm)</th>
                    <th className="px-3 py-3">Final inside radius</th>
                    <th className="px-3 py-3">C-C height</th>
                    <th className="px-3 py-3">Offset reading</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.steps.map((s, i) => (
                    <tr
                      key={s.no}
                      onClick={() => seekTo((s.startMm + s.endMm) / 2)}
                      className={cn(
                        "cursor-pointer border-t border-white/10 text-white/90 transition hover:bg-white/[0.06]",
                        active === i && "bg-[#7c5cff]/20",
                      )}
                    >
                      <td className="px-3 py-2.5 text-[#8f7dff]">{s.no}</td>
                      <td className="px-3 py-2.5 font-sans font-semibold">
                        {s.label}
                        {s.status === "press" ? <span className="ml-2 rounded-full bg-[#ff7a9c]/20 px-2 py-0.5 text-[10px] font-bold text-[#ff9db5]">PRESS</span> : null}
                        {s.status === "flat" ? <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#c7b6ff]">FLAT</span> : null}
                      </td>
                      <td className="px-3 py-2.5">{fmt(s.startMm, 0)} → {fmt(s.endMm, 0)}</td>
                      <td className="px-3 py-2.5">{fmt(s.lengthMm, 0)}</td>
                      <td className="px-3 py-2.5">{Number.isFinite(s.RiFinal) ? `${fmt(s.RiFinal, 0)} mm` : "flat"}</td>
                      <td className="px-3 py-2.5">{fmt(s.h, 1)} mm</td>
                      <td className="px-3 py-2.5 font-bold text-[#a5b4ff]">{fmt(s.reading, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-4 grid gap-2 text-[14px] leading-relaxed text-[#b9b4dd]">
              {plan.steps.filter((s) => s.note).map((s) => (
                <li key={s.no}>
                  <strong className="text-white">{s.label}:</strong> {s.note}
                </li>
              ))}
              <li>
                Roll the first and last {fmt(machine.pcd / 2, 0)} mm of the sheet with a pre-bend or leave trim allowance: the edges
                stay flat between the bottom rollers.
              </li>
            </ul>
          </section>
        </>
      ) : (
        <p role="alert" className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 text-[#ffd9a8]">
          Check the thickness and width, or the tank profile. A plan cannot be built from these values.
        </p>
      )}
    </div>
  );
}
