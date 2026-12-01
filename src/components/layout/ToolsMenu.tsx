"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { track } from "@/lib/analytics/events";
import { type NavItem, toolLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ---------- snail geometry (SVG units) ----------
 * One continuous logarithmic spiral. Its open head sits right under the "Tools" title and it curls
 * clockwise toward the centre, so every turn is joined to the one outside it.
 */
const W = 360;
const H = 392;
const CX = 180;
const CY = 196;
const R0 = 150; // centre-line radius at the head
const K = 0.138; // each full turn shrinks the radius to ~42%
const BAND = 0.36; // ribbon width as a fraction of the radius
const THETA_END = 14.4; // about 2.3 turns
const START = -Math.PI / 2; // 12 o'clock, then clockwise
const GAP = 0.05; // radians left between neighbouring tiles
const TOOL_STEP = 0.6; // the four tool tiles are the biggest

const rAt = (th: number) => R0 * Math.exp(-K * th);
const pt = (th: number, f: number) => {
  const r = rAt(th) * f;
  const a = START + th;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};
const f2 = (n: number) => n.toFixed(1);

type Tile = { d: string; x: number; y: number; nx: number; ny: number; rot: number };

function buildTiles(): Tile[] {
  const out: Tile[] = [];
  let th = 0;
  let i = 0;
  const fo = 1 + BAND / 2 - 0.015;
  const fi = 1 - BAND / 2 + 0.015;
  while (th < THETA_END - 0.05) {
    const step =
      i < toolLinks.length ? TOOL_STEP : Math.max(0.14, 0.46 * (rAt(th) / R0) ** 0.32);
    const a = th + GAP / 2;
    const b = Math.min(th + step, THETA_END) - GAP / 2;
    const n = 5;
    const outer: string[] = [];
    const inner: string[] = [];
    for (let s = 0; s <= n; s++) {
      const t = a + ((b - a) * s) / n;
      const [ox, oy] = pt(t, fo);
      const [ix, iy] = pt(t, fi);
      outer.push(`${f2(ox)} ${f2(oy)}`);
      inner.unshift(`${f2(ix)} ${f2(iy)}`);
    }
    const mid = (a + b) / 2;
    const [x, y] = pt(mid, 1);
    const ang = START + mid;
    let rot = ((((ang * 180) / Math.PI + 90 + 180) % 360) + 360) % 360 - 180;
    if (rot > 90) rot -= 180;
    if (rot < -90) rot += 180;
    out.push({
      d: `M${outer.join("L")}L${inner.join("L")}Z`,
      x,
      y,
      nx: Math.cos(ang),
      ny: Math.sin(ang),
      rot,
    });
    th += step;
    i++;
  }
  return out;
}

function shellPath() {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let t = 0; t <= THETA_END; t += 0.08) {
    const r = rAt(t);
    const a = START + t;
    const po = r * (1 + BAND / 2) + 6 + 0.03 * r;
    const pi = Math.max(2, r * (1 - BAND / 2) - 6 - 0.03 * r);
    outer.push(`${f2(CX + po * Math.cos(a))} ${f2(CY + po * Math.sin(a))}`);
    inner.unshift(`${f2(CX + pi * Math.cos(a))} ${f2(CY + pi * Math.sin(a))}`);
  }
  return `M${outer.join("L")}L${inner.join("L")}Z`;
}

function centreLine() {
  const pts: string[] = [];
  for (let t = 0; t <= THETA_END; t += 0.08) {
    const [x, y] = pt(t, 1);
    pts.push(`${f2(x)} ${f2(y)}`);
  }
  return `M${pts.join("L")}`;
}

const TILES = buildTiles();
const SHELL = shellPath();
const CENTRE = centreLine();

/**
 * Desktop "Tools" item. Hover or keyboard focus opens a snail: a spiral of white tiles on a dark
 * shell, head under the title, curling clockwise. The first four tiles are the tools.
 */
export function ToolsMenu({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState<number | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const timer = useRef<number | undefined>(undefined);
  const touchRef = useRef(false);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    setOpen(false);
    setHot(null);
  }, [pathname]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setOpen(false);
      setHot(null);
    }, 160);
  };

  const tool = hot === null ? null : toolLinks[hot];

  return (
    <div
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") show();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") hide();
      }}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          setHot(null);
        }
      }}
    >
      <TrackedLink
        href={item.href}
        aria-current={active ? "page" : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? `${uid}-panel` : undefined}
        onPointerDown={(e) => {
          touchRef.current = e.pointerType === "touch";
        }}
        onClick={(e) => {
          // Touch has no hover: the first tap opens the snail, the second follows the link.
          if (touchRef.current && !open) {
            e.preventDefault();
            show();
          }
        }}
        event={{ name: "cta_click", label: item.label, location: "header_nav" }}
        className={cn(
          "relative inline-flex items-center py-2 text-[15px] font-semibold whitespace-nowrap transition-colors xl:text-base",
          "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform hover:text-gold-dark hover:after:scale-x-100 focus-visible:text-gold-dark focus-visible:after:scale-x-100",
          active || open ? "text-gold-dark after:scale-x-100" : "text-brand",
        )}
      >
        {item.label}
        {item.badge ? (
          <span className="ml-1.5 rounded-full bg-gold px-2 py-0.5 align-middle text-[10px] leading-none font-bold tracking-wider text-brand-dark uppercase">
            {item.badge}
          </span>
        ) : null}
      </TrackedLink>

      {open ? (
        <div
          id={`${uid}-panel`}
          className="snail-drop absolute top-full left-1/2 z-50 w-[380px] pt-1"
          style={{ transformOrigin: "50% 0" }}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mx-auto block h-auto w-[360px] -translate-x-10 overflow-visible"
            aria-label="Tools"
          >
            <defs>
              <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#241466" />
                <stop offset="1" stopColor="#0c0a26" />
              </linearGradient>
              <linearGradient id={`${uid}-tile`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#e9e4fb" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff0b8" />
                <stop offset="1" stopColor="#f0b83a" />
              </linearGradient>
              <filter id={`${uid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="120%" height="125%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#05031a" floodOpacity=".45" />
              </filter>
              {/* the shell is drawn in along the spiral, head first */}
              <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                <path className="snail-reveal" pathLength={1} d={CENTRE} fill="none" stroke="#fff" strokeWidth="76" strokeLinecap="round" strokeLinejoin="round" />
              </mask>
            </defs>

            <g mask={`url(#${uid}-mask)`}>
              <path d={SHELL} fill="#7c5cff" opacity=".55" filter={`url(#${uid}-glow)`} />
              <path d={SHELL} fill={`url(#${uid}-shell)`} stroke="#140c3a" strokeWidth="5" strokeLinejoin="round" />
              <path d={SHELL} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1" strokeLinejoin="round" />
            </g>

            <g filter={`url(#${uid}-shadow)`}>
              {TILES.map((t, i) => {
                const isTool = i < toolLinks.length;
                const delay = `${0.08 + i * 0.026}s`;
                if (!isTool)
                  return (
                    <path
                      key={i}
                      className="snail-tile"
                      style={{ animationDelay: delay }}
                      d={t.d}
                      fill={`url(#${uid}-tile)`}
                      fillOpacity={0.9 - Math.min(0.45, i * 0.012)}
                      stroke="#fff"
                      strokeOpacity={0.4}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      pointerEvents="none"
                    />
                  );
                const l = toolLinks[i];
                const lift = hot === i ? 7 : 0;
                const go = (e: ReactMouseEvent) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  track({ name: "cta_click", label: l.label, location: "header_tools_snail" });
                  router.push(l.href);
                };
                return (
                  <g key={l.id} className="snail-tile" style={{ animationDelay: delay }}>
                    <a
                      href={l.href}
                      onClick={go}
                      onPointerEnter={() => setHot(i)}
                      onFocus={() => setHot(i)}
                      onBlur={() => setHot((h) => (h === i ? null : h))}
                      aria-label={`${l.label}${l.status === "soon" ? ", coming soon" : ""}`}
                      className="cursor-pointer outline-none"
                    >
                      <g
                        style={{
                          transform: `translate(${t.nx * lift}px, ${t.ny * lift}px)`,
                          transition: "transform .2s cubic-bezier(.22,1,.36,1), opacity .2s",
                          opacity: hot !== null && hot !== i ? 0.6 : 1,
                        }}
                      >
                        <path
                          d={t.d}
                          fill={hot === i ? `url(#${uid}-gold)` : `url(#${uid}-tile)`}
                          stroke={hot === i ? "#fff6d6" : "#fff"}
                          strokeWidth="2.4"
                          strokeLinejoin="round"
                        />
                        <text
                          x={t.x}
                          y={t.y}
                          transform={`rotate(${t.rot.toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)})`}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="9"
                          fontWeight="800"
                          letterSpacing="1"
                          fill="#2a1a78"
                          style={{ pointerEvents: "none", textTransform: "uppercase" }}
                        >
                          {l.short}
                        </text>
                        {l.status === "soon" ? (
                          <circle cx={t.x + t.nx * 17} cy={t.y + t.ny * 17} r="2.2" fill="#d97706" pointerEvents="none" />
                        ) : null}
                      </g>
                    </a>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* full name and function of the hovered tile */}
          <div
            aria-live="polite"
            className="mx-auto mt-1 min-h-[92px] w-[330px] rounded-2xl border border-white/15 bg-[#0d0a26]/95 p-3.5 text-white shadow-[0_20px_44px_-16px_rgb(79_70_229/0.7),0_1px_0_rgb(255_255_255/0.12)_inset] backdrop-blur-xl"
          >
            {tool ? (
              <div key={tool.id} className="snail-card">
                <p className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold">{tool.label}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                      tool.status === "live" ? "bg-[#34d399]/20 text-[#7ef0c0]" : "bg-[#ffb55e]/20 text-[#ffcf8f]",
                    )}
                  >
                    {tool.status === "live" ? "Live" : "Coming soon"}
                  </span>
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-[#c4bee8]">{tool.description}</p>
              </div>
            ) : (
              <p className="grid h-[64px] place-items-center text-center text-[12.5px] text-[#9b94cc]">
                Point at a tile to see what each tool does.
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
