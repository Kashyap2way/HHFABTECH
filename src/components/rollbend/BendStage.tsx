"use client";

import { CheckIcon, FastForwardIcon, PauseIcon, PlayIcon, RewindIcon, RotateCcwIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fmt } from "@/lib/calculator/units";
import { heightFor } from "@/lib/rollbend/core";
import { cn } from "@/lib/utils";

export type StageStep = {
  startMm: number;
  endMm: number;
  /** neutral radius of the FINISHED part (a huge number when flat) */
  RfNeutral: number;
  /** geometry height used to draw the roller */
  hDraw: number;
  /** offset height (c-c) to set */
  h: number;
  reading: number;
  status: "roll" | "flat" | "press";
  label: string;
  /** final inside radius of the finished part (Infinity = flat); shown in the guided stop panel */
  RiFinal?: number;
};

export type StageMachine = {
  rb: number;
  rt: number;
  pcd: number;
  hMax: number;
  hMin: number;
  t: number;
};

type Props = {
  steps: readonly StageStep[];
  totalMm: number;
  machine: StageMachine;
  defaultView?: "close" | "full";
  /** Jump to a sheet position: change `key` to seek again */
  seek?: { pos: number; key: number } | null;
  onStepChange?: (index: number) => void;
  className?: string;
  /** shown in the heading */
  title?: string;
  /** Auto-run: Play feeds the sheet and stops wherever the offset height must change */
  guided?: boolean;
};

const smooth = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const BW = 60; // blend distance (mm) either side of a step boundary
const LEFT_CAP = 700;

function stepIndex(steps: readonly StageStep[], s: number) {
  for (let i = 0; i < steps.length; i++) if (s < steps[i].endMm) return i;
  return steps.length - 1;
}

/** Roller setting at position s, easing across step boundaries so the roller glides rather than jumps. */
function setting(steps: readonly StageStep[], s: number) {
  const i = stepIndex(steps, s);
  const cur = steps[i];
  let a = cur;
  let b = cur;
  let k = 0;
  if (i > 0 && s < cur.startMm + BW) {
    a = steps[i - 1];
    b = cur;
    k = smooth((s - (cur.startMm - BW)) / (2 * BW));
  } else if (i < steps.length - 1 && s > cur.endMm - BW) {
    a = cur;
    b = steps[i + 1];
    k = smooth((s - (cur.endMm - BW)) / (2 * BW));
  }
  const l = (x: number, y: number) => x + (y - x) * k;
  return {
    i,
    hDraw: l(a.hDraw, b.hDraw),
    h: l(a.h, b.h),
    reading: l(a.reading, b.reading),
    press: l(a.status === "press" ? 1 : 0, b.status === "press" ? 1 : 0),
  };
}

function riFromH(h: number, m: StageMachine) {
  const f = (r: number) => heightFor(r, m.t, m.rb, m.rt, m.pcd);
  let lo = m.rt + 1e-6;
  let hi = 1e7;
  if (h >= f(hi)) return hi;
  if (h <= f(lo)) return lo;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < h) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

type Chunk = { d: string; status: StageStep["status"] };
type Scene = {
  Ri: number;
  Rn: number;
  thetaC: number;
  yb: number;
  arc: string;
  left: string;
  chunks: Chunk[];
  pts: number[];
};

function scene(s: number, hDraw: number, steps: readonly StageStep[], total: number, m: StageMachine, ds: number): Scene {
  const Ri = riFromH(hDraw, m);
  const Rn = Ri + m.t / 2;
  const half = m.pcd / 2;
  const thetaC = Math.asin(Math.min(1, half / (Ri + m.t + m.rb)));
  const yb = Math.sqrt((Ri + m.t + m.rb) ** 2 - half * half);
  const Cy = -yb;
  const P = (a: number): [number, number] => [Rn * Math.sin(a), Cy + Rn * Math.cos(a)];
  const [lx, ly] = P(-thetaC);
  const [rx, ry] = P(thetaC);
  const arc =
    Rn > 2e5
      ? `M${lx.toFixed(1)} ${ly.toFixed(1)}L${rx.toFixed(1)} ${ry.toFixed(1)}`
      : `M${lx.toFixed(1)} ${ly.toFixed(1)}A${Rn.toFixed(1)} ${Rn.toFixed(1)} 0 0 0 ${rx.toFixed(1)} ${ry.toFixed(1)}`;

  const archLen = thetaC * Rn;
  const remaining = Math.max(0, total - (s + archLen));
  const Ll = Math.min(LEFT_CAP, remaining);
  const left = `M${lx.toFixed(1)} ${ly.toFixed(1)}L${(lx - Math.cos(thetaC) * Ll).toFixed(1)} ${(ly - Math.sin(thetaC) * Ll).toFixed(1)}`;

  // Formed part: leaves the right roller heading up-right, then curls with each part's FINAL curvature.
  const chunks: Chunk[] = [];
  const pts: number[] = [rx, ry];
  let x = rx;
  let y = ry;
  let beta = thetaC;
  const sm0 = s - archLen;
  let v = 0;
  let curIdx = -1;
  let d = "";
  while (v < sm0) {
    const step = Math.min(ds, sm0 - v);
    const mid = sm0 - v - step / 2;
    const idx = stepIndex(steps, mid);
    if (idx !== curIdx) {
      if (d) chunks.push({ d, status: steps[curIdx].status });
      d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      curIdx = idx;
    }
    const kappa = 1 / steps[idx].RfNeutral;
    const bm = beta + (kappa * step) / 2;
    x += Math.cos(bm) * step;
    y -= Math.sin(bm) * step;
    beta += kappa * step;
    v += step;
    d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
    pts.push(x, y);
  }
  if (d && curIdx >= 0) chunks.push({ d, status: steps[curIdx].status });
  return { Ri, Rn, thetaC, yb, arc, left, chunks, pts };
}

const SPEEDS = [0.5, 1, 2, 4] as const;
const COLORS = { roll: "#f1c75b", flat: "#c7b6ff", press: "#ff7a9c" } as const;

export function BendStage({
  steps,
  totalMm,
  machine: m,
  defaultView = "close",
  seek,
  onStepChange,
  className,
  title = "Side view · live",
  guided = false,
}: Props) {
  const [pos, setPos] = useState(() => (defaultView === "close" ? totalMm * 0.4 : 0));
  const [playing, setPlaying] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [view, setView] = useState<"close" | "full">(defaultView);
  const posRef = useRef(pos);
  const dirRef = useRef(dir);
  dirRef.current = dir;
  const lastIdx = useRef(-1);
  /** current feed speed (mm/s): eased towards the target so motion starts, stops and turns smoothly */
  const vRef = useRef(0);
  const [auto, setAuto] = useState(guided);
  const autoRef = useRef(auto);
  autoRef.current = auto;
  /** index of the step whose height the operator must set before the sheet continues */
  const [pending, setPending] = useState<number | null>(null);
  const pendingRef = useRef<number | null>(null);
  /** stops already confirmed (set) by the operator */
  const doneRef = useRef<Set<number>>(new Set());

  const total = Math.max(1, totalMm);
  const baseSpeed = Math.max(120, total / 22);
  const ds = Math.max(6, Math.min(28, total / 380));

  /** Where the sheet stops for a height change: just before the roller starts to glide into each step. */
  const stops = useMemo(() => {
    const out: { idx: number; pos: number }[] = [];
    steps.forEach((st, i) => {
      const prev = steps[i - 1];
      const changes = !prev || Math.abs(st.reading - prev.reading) > 0.05 || st.status !== prev.status;
      if (changes) out.push({ idx: i, pos: i === 0 ? 0 : Math.max(0, st.startMm - BW) });
    });
    return out;
  }, [steps]);
  const stopsRef = useRef(stops);
  stopsRef.current = stops;

  const markDoneBefore = useCallback((p: number) => {
    doneRef.current = new Set(stopsRef.current.filter((x) => x.pos < p - 0.5).map((x) => x.idx));
    pendingRef.current = null;
    setPending(null);
  }, []);

  // keep position valid if the plan changes underneath
  useEffect(() => {
    posRef.current = Math.min(posRef.current, total);
    setPos(posRef.current);
  }, [total]);

  useEffect(() => {
    if (!seek) return;
    posRef.current = Math.max(0, Math.min(total, seek.pos));
    setPos(posRef.current);
    setPlaying(false);
    markDoneBefore(posRef.current);
  }, [seek, total, markDoneBefore]);

  // a new plan invalidates earlier confirmations
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when the steps change
  useEffect(() => {
    doneRef.current = new Set();
    pendingRef.current = null;
    setPending(null);
  }, [steps]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = 0;
    vRef.current = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const prevPos = posRef.current;
      // target speed: full speed, slowing over the last 140 mm before a guided stop
      let target = baseSpeed * speed;
      if (autoRef.current && dirRef.current > 0) {
        const next = stopsRef.current.find((x) => !doneRef.current.has(x.idx) && x.pos > prevPos + 0.5);
        if (next) target *= Math.max(0.22, Math.min(1, (next.pos - prevPos) / 140));
      }
      vRef.current += (target - vRef.current) * Math.min(1, dt * 7);
      let np = prevPos + dirRef.current * Math.max(8, vRef.current) * dt;
      let stop = false;
      if (autoRef.current && dirRef.current > 0) {
        const hit = stopsRef.current.find(
          (x) => !doneRef.current.has(x.idx) && x.pos >= prevPos - 0.5 && x.pos <= np,
        );
        if (hit) {
          posRef.current = hit.pos;
          setPos(hit.pos);
          pendingRef.current = hit.idx;
          setPending(hit.idx);
          setPlaying(false);
          return;
        }
      }
      if (np >= total) {
        np = total;
        stop = dirRef.current > 0;
      } else if (np <= 0) {
        np = 0;
        stop = dirRef.current < 0;
      }
      posRef.current = np;
      setPos(np);
      if (stop) setPlaying(false);
      else id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, speed, total, baseSpeed]);

  const confirmHeight = () => {
    if (pendingRef.current === null) return;
    doneRef.current.add(pendingRef.current);
    pendingRef.current = null;
    setPending(null);
    setDir(1);
    dirRef.current = 1;
    setPlaying(true);
  };
  const restart = () => {
    posRef.current = 0;
    setPos(0);
    setDir(1);
    dirRef.current = 1;
    doneRef.current = new Set();
    pendingRef.current = null;
    setPending(null);
    setPlaying(false);
  };

  const togglePlay = () => {
    if (pendingRef.current !== null) {
      confirmHeight();
      return;
    }
    if (!playing) {
      if (dir > 0 && posRef.current >= total - 0.5) {
        posRef.current = 0;
        doneRef.current = new Set();
      }
      if (dir < 0 && posRef.current <= 0.5) posRef.current = total;
      setPos(posRef.current);
    }
    setPlaying((p) => !p);
  };
  const go = (d: 1 | -1) => {
    if (d > 0 && pendingRef.current !== null) {
      confirmHeight();
      return;
    }
    setDir(d);
    dirRef.current = d;
    if (!playing) {
      if (d > 0 && posRef.current >= total - 0.5) posRef.current = 0;
      if (d < 0 && posRef.current <= 0.5) posRef.current = total;
      setPos(posRef.current);
      setPlaying(true);
    }
  };

  const s = Math.max(0, Math.min(total, pos));
  const st = useMemo(() => setting(steps, s), [steps, s]);
  const sc = useMemo(() => scene(s, st.hDraw, steps, total, m, ds), [s, st.hDraw, steps, total, m, ds]);

  useEffect(() => {
    if (st.i !== lastIdx.current) {
      lastIdx.current = st.i;
      onStepChange?.(st.i);
    }
  }, [st.i, onStepChange]);

  // Fixed viewBox for the whole run (full view): the union of the formed part at sampled positions.
  const fullBox = useMemo(() => {
    let x0 = -m.pcd / 2 - m.rb - 120;
    let x1 = m.pcd / 2 + m.rb + 120;
    let y0 = -m.hMax - m.rt - 40;
    let y1 = m.rb + 60;
    const dsBig = Math.max(ds, total / 70);
    const N = 24;
    for (let k = 1; k <= N; k++) {
      const sp = (total * k) / N;
      const ss = setting(steps, sp);
      const sce = scene(sp, ss.hDraw, steps, total, m, dsBig);
      for (let i = 0; i < sce.pts.length; i += 2) {
        x0 = Math.min(x0, sce.pts[i]);
        x1 = Math.max(x1, sce.pts[i]);
        y0 = Math.min(y0, sce.pts[i + 1]);
        y1 = Math.max(y1, sce.pts[i + 1]);
      }
    }
    const padX = (x1 - x0) * 0.04;
    const padY = (y1 - y0) * 0.05;
    return { x: x0 - padX, y: y0 - padY, w: x1 - x0 + 2 * padX, h: y1 - y0 + 2 * padY };
  }, [steps, total, m, ds]);

  const box = view === "close" ? { x: -340, y: -360, w: 680, h: 480 } : fullBox;
  const sw = Math.max(m.t, box.w / 170);
  const hx = m.pcd / 2;
  const topY = -st.hDraw;
  const spinB = ((s / m.rb) * 180) / Math.PI;
  const spinT = -((s / m.rt) * 180) / Math.PI;
  const cur = steps[st.i];
  const stopStep = pending !== null ? steps[pending] : null;
  const finished = auto && !playing && pending === null && s >= total - 0.5;

  const roller = (cx: number, cy: number, r: number, spin: number, id: string) => (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill={`url(#bs-steel-${id})`} stroke="#7a75a8" strokeWidth={Math.max(1.2, box.w / 700)} />
      <g transform={`rotate(${spin.toFixed(2)})`}>
        <circle r={r * 0.78} fill="none" stroke="#fff" strokeOpacity=".45" strokeDasharray={`${r * 0.05} ${r * 0.12}`} />
        <rect x={-r * 0.1} y={-r * 0.93} width={r * 0.2} height={r * 0.3} rx={r * 0.03} fill="#2a2457" opacity=".85" />
        <circle r={r * 0.14} fill="#fff" fillOpacity=".75" />
      </g>
    </g>
  );

  const ctlBtn =
    "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none aria-pressed:border-transparent aria-pressed:bg-linear-to-r aria-pressed:from-[#7c5cff] aria-pressed:to-[#2f8bff] aria-pressed:shadow-[0_6px_22px_rgb(79_70_229/0.5)]";

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">{title}</p>
          <p className="mt-0.5 text-sm font-semibold text-white">
            {cur?.label}
            <span className="ml-2 font-mono text-xs font-normal text-[#a8a2d4]">
              {fmt(s, 0)} / {fmt(total, 0)} mm
            </span>
          </p>
        </div>
        <p className="text-right">
          <span className="block font-mono text-[11px] text-[#a8a2d4]">offset reading</span>
          <span className="font-mono text-3xl font-bold text-white tabular-nums">{fmt(st.reading, 1)}</span>
          {st.press > 0.5 ? (
            <span className="ml-2 rounded-full bg-[#ff7a9c]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#ff9db5]">PRESS</span>
          ) : null}
        </p>
      </div>

      <svg
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        role="img"
        aria-label={`Three roller bending animation. Sheet position ${fmt(s, 0)} of ${fmt(total, 0)} millimetres, offset reading ${fmt(st.reading, 1)}.`}
        className="h-auto w-full rounded-2xl border border-white/10 bg-[#0b0a16] [contain:paint]"
      >
        <defs>
          {(["t", "l", "r"] as const).map((id) => (
            <radialGradient key={id} id={`bs-steel-${id}`} cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#f4f2ff" />
              <stop offset=".55" stopColor="#b9b4dd" />
              <stop offset="1" stopColor="#6d68a0" />
            </radialGradient>
          ))}
        </defs>

        {/* frame */}
        <rect x={-hx - m.rb - 70} y={m.rb + 10} width={m.pcd + 2 * m.rb + 140} height={20} rx="10" fill="#8f7dff" fillOpacity=".12" stroke="#5a5390" />
        <path d={`M${-hx} ${m.rb + 10}V30M${hx} ${m.rb + 10}V30`} stroke="#5a5390" strokeWidth="3" />
        <path d={`M0 ${-m.hMax - m.rt - 20}V${m.rb + 10}`} stroke="#8f7dff" strokeOpacity=".35" strokeDasharray="8 8" />

        {/* sheet: unformed (left), loaded arc, formed (right) */}
        <path d={sc.left} stroke={COLORS.flat} strokeOpacity=".7" strokeWidth={sw} fill="none" strokeLinecap="round" />
        <path d={sc.arc} stroke="#fff" strokeOpacity={0.9} strokeWidth={sw} fill="none" strokeLinecap="round" />
        {sc.chunks.map((c, i) => (
          <g key={`${i}-${c.status}`}>
            {c.status === "press" ? <path d={c.d} stroke={COLORS.press} strokeWidth={sw * 2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".22" /> : null}
            <path d={c.d} stroke={COLORS[c.status]} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}

        {/* rollers */}
        {roller(-hx, 0, m.rb, spinB, "l")}
        {roller(hx, 0, m.rb, spinB, "r")}
        {st.press > 0.5 ? <circle cx={0} cy={topY} r={m.rt + 8} fill="none" stroke={COLORS.press} strokeWidth="3" opacity=".8" /> : null}
        {roller(0, topY, m.rt, spinT, "t")}

        {/* h dimension */}
        <g stroke="#d9d3ff" strokeWidth="1.4" fill="#d9d3ff" fontSize="14" fontWeight="600">
          <path d={`M${m.rt + 18} 0V${topY}`} fill="none" />
          <path d={`M${m.rt + 12} 0h12M${m.rt + 12} ${topY}h12`} fill="none" />
          {view === "close" ? (
            <text x={m.rt + 30} y={topY / 2 + 5} stroke="none">
              h {fmt(st.h, 1)}
            </text>
          ) : null}
        </g>
      </svg>

      {/* guided stop: set the height, then the sheet continues */}
      {stopStep ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ffb36b]/40 bg-[#ffb36b]/10 p-4"
        >
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#ffb36b] uppercase">
              Stopped · adjust height
            </p>
            <p className="mt-1 text-base font-semibold text-white">
              {stopStep.label}: set offset reading{" "}
              <span className="font-mono text-xl text-[#ffd9a8]">{fmt(stopStep.reading, 1)}</span>
              {stopStep.status === "press" ? " (press at the lowest position)" : ""}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#d5d0f5]">
              c-c height {fmt(stopStep.h, 1)} mm ·{" "}
              {Number.isFinite(stopStep.RiFinal ?? Number.NaN)
                ? `final inside radius ${fmt(stopStep.RiFinal as number, 0)} mm`
                : stopStep.status === "flat"
                  ? "flat section"
                  : "radius from the height"}
            </p>
          </div>
          <button
            type="button"
            onClick={confirmHeight}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-linear-to-r from-[#7c5cff] to-[#2f8bff] px-6 text-sm font-bold text-white shadow-[0_8px_26px_rgb(79_70_229/0.5)] transition hover:brightness-110 focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none"
          >
            <CheckIcon aria-hidden="true" className="size-4" />
            Height set · continue
          </button>
        </div>
      ) : finished ? (
        <p role="status" className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm font-semibold text-emerald-200">
          Shell complete: every section rolled to its radius.
        </p>
      ) : null}

      {/* controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" aria-pressed={dir < 0} onClick={() => go(-1)} className={ctlBtn}>
          <RewindIcon aria-hidden="true" className="size-4" />
          Reverse
        </button>
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex h-11 min-w-28 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-[13px] font-bold text-[#1b1147] shadow-[0_6px_24px_rgb(143_125_255/0.45)] transition hover:bg-[#ece8ff] focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none"
        >
          {playing ? <PauseIcon aria-hidden="true" className="size-4" /> : <PlayIcon aria-hidden="true" className="size-4" />}
          {playing ? "Pause" : pending !== null ? "Continue" : "Play"}
        </button>
        <button type="button" onClick={restart} className={ctlBtn}>
          <RotateCcwIcon aria-hidden="true" className="size-4" />
          Restart
        </button>
        <button type="button" aria-pressed={auto} onClick={() => setAuto((v) => !v)} className={ctlBtn}>
          Stop at height changes
        </button>
        <button type="button" aria-pressed={dir > 0} onClick={() => go(1)} className={ctlBtn}>
          Forward
          <FastForwardIcon aria-hidden="true" className="size-4" />
        </button>
        <div role="group" aria-label="Speed" className="ml-auto flex rounded-full border border-white/10 bg-black/40 p-1">
          {SPEEDS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={speed === v}
              onClick={() => setSpeed(v)}
              className="h-8 cursor-pointer rounded-full px-3 font-mono text-xs text-[#a8a2d4] aria-pressed:bg-white/15 aria-pressed:text-white"
            >
              {v}×
            </button>
          ))}
        </div>
        <div role="group" aria-label="View" className="flex rounded-full border border-white/10 bg-black/40 p-1">
          {(["close", "full"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className="h-8 cursor-pointer rounded-full px-3 text-xs font-semibold text-[#a8a2d4] aria-pressed:bg-white/15 aria-pressed:text-white"
            >
              {v === "close" ? "Close-up" : "Full shape"}
            </button>
          ))}
        </div>
      </div>
      <input
        type="range"
        aria-label="Sheet position"
        min={0}
        max={Math.round(total)}
        step={1}
        value={Math.round(s)}
        onChange={(e) => {
          posRef.current = Number(e.target.value);
          setPos(posRef.current);
          setPlaying(false);
          markDoneBefore(posRef.current);
        }}
        className="h-2 w-full cursor-pointer accent-[#8f7dff]"
      />
    </div>
  );
}

export const useSeek = () => {
  const [seek, setSeek] = useState<{ pos: number; key: number } | null>(null);
  const to = useCallback((pos: number) => setSeek((p) => ({ pos, key: (p?.key ?? 0) + 1 })), []);
  return [seek, to] as const;
};
