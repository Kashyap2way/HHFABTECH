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

/* ---------- compact snail geometry (SVG units, y down) ----------
 * One gentle spiral hook. Its head hangs from the header on a stem with concave fillets, then it
 * curls clockwise through exactly four tiles (one per tool). Tile length is constant, so the angle
 * each tile covers is solved from the radius there: no tile is squashed as the spiral tightens.
 */
const CX = 150; // x of the stem (aligned with the "Tools" title)
const R0 = 100; // centre-line radius at the head
const SHRINK = 10; // px of radius lost per radian
const TILE_H = 34; // tile thickness
const PAD = 6; // shell margin around the tiles
const RIB = TILE_H + PAD * 2; // shell thickness
const TILE_LEN = 70;
const TILE_GAP = 6;
const STEM_W = 40;
const STEM_H = 22; // header edge to the top of the shell
const FIL = 14; // fillet where the stem meets the header
const FIL2 = 8; // fillet where the stem meets the shell
const CY = STEM_H + R0 + RIB / 2;
const START = -Math.PI / 2;
const HEAD_TH = -0.42; // the shell starts a little left of the stem
const VB = { x: 60, y: 0, w: 230, h: 250 };

const rAt = (th: number) => R0 - SHRINK * th;
const pt = (th: number, off = 0) => {
  const r = rAt(th) + off;
  const a = START + th;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};
const f1 = (n: number) => n.toFixed(1);

type Tile = { d: string; x: number; y: number; nx: number; ny: number; rot: number };

function build() {
  const inset = 3; // the 6px round-join stroke grows each tile back to full size
  const tiles: Tile[] = [];
  let th = 0.02;
  for (let i = 0; i < toolLinks.length; i++) {
    // constant tile length: solve the angle from the radius at the tile's middle
    let span = TILE_LEN / rAt(th + 0.4);
    span = TILE_LEN / rAt(th + span / 2);
    span = TILE_LEN / rAt(th + span / 2);
    const a = th + inset / rAt(th);
    const b = th + span - inset / rAt(th + span);
    const n = 7;
    const outer: string[] = [];
    const inner: string[] = [];
    for (let s = 0; s <= n; s++) {
      const t = a + ((b - a) * s) / n;
      const [ox, oy] = pt(t, TILE_H / 2 - inset);
      const [ix, iy] = pt(t, -(TILE_H / 2 - inset));
      outer.push(`${f1(ox)} ${f1(oy)}`);
      inner.unshift(`${f1(ix)} ${f1(iy)}`);
    }
    const mid = (a + b) / 2;
    const [x, y] = pt(mid);
    const ang = START + mid;
    let rot = ((((ang * 180) / Math.PI + 90 + 180) % 360) + 360) % 360 - 180;
    if (rot > 90) rot -= 180;
    if (rot < -90) rot += 180;
    tiles.push({
      d: `M${outer.join("L")}L${inner.join("L")}Z`,
      x,
      y,
      nx: Math.cos(ang),
      ny: Math.sin(ang),
      rot,
    });
    th += span + TILE_GAP / rAt(th + span);
  }
  const end = th - TILE_GAP / rAt(th) + 0.3;
  const pts: string[] = [];
  for (let t = HEAD_TH; t <= end; t += 0.05) {
    const [x, y] = pt(t);
    pts.push(`${f1(x)} ${f1(y)}`);
  }
  const x1 = CX - STEM_W / 2;
  const x2 = CX + STEM_W / 2;
  const S = STEM_H;
  const stem =
    `M${x1 - FIL} 0Q${x1} 0 ${x1} ${FIL}L${x1} ${S - FIL2}Q${x1} ${S} ${x1 - FIL2} ${S}` +
    `L${x1 - FIL2} ${S + 5}L${x2 + FIL2} ${S + 5}L${x2 + FIL2} ${S}Q${x2} ${S} ${x2} ${S - FIL2}` +
    `L${x2} ${FIL}Q${x2} 0 ${x2 + FIL} 0Z`;
  return { tiles, centre: `M${pts.join("L")}`, stem };
}

const { tiles: TILES, centre: CENTRE, stem: STEM } = build();

/**
 * Desktop "Tools" item. Hover or keyboard focus opens a compact snail that hangs from the header
 * on filleted stem and curls clockwise through the four tools.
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
          className="snail-drop absolute top-full left-1/2 z-50 -mt-px"
          style={{
            width: VB.w,
            marginLeft: -(CX - VB.x),
            transformOrigin: `${CX - VB.x}px 0`,
          }}
        >
          <svg
            viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
            className="block h-auto w-full overflow-visible"
            aria-label="Tools"
          >
            <defs>
              {/* one user-space gradient so the stem and the shell are a single surface */}
              <linearGradient id={`${uid}-shell`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VB.h}>
                <stop offset="0" stopColor="#2e1a7a" />
                <stop offset="1" stopColor="#0c0a26" />
              </linearGradient>
              <linearGradient id={`${uid}-tile`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#e6e0fa" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff0b8" />
                <stop offset="1" stopColor="#f0b83a" />
              </linearGradient>
              <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#1a0f4a" floodOpacity=".35" />
              </filter>
            </defs>

            <g filter={`url(#${uid}-shadow)`}>
              <path d={CENTRE} fill="none" stroke={`url(#${uid}-shell)`} strokeWidth={RIB} strokeLinecap="round" strokeLinejoin="round" />
              <path d={STEM} fill={`url(#${uid}-shell)`} />
            </g>
            <path d={CENTRE} fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth={RIB - 1} strokeLinecap="round" strokeLinejoin="round" />
            <path d={CENTRE} fill="none" stroke={`url(#${uid}-shell)`} strokeWidth={RIB - 3} strokeLinecap="round" strokeLinejoin="round" />

            {TILES.map((t, i) => {
              const l = toolLinks[i];
              const soon = l.status === "soon";
              const lift = hot === i && !soon ? 4 : 0;
              const go = (e: ReactMouseEvent) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                if (soon) return;
                track({ name: "cta_click", label: l.label, location: "header_tools_snail" });
                router.push(l.href);
              };
              const fill = hot === i && !soon ? `url(#${uid}-gold)` : `url(#${uid}-tile)`;
              return (
                <g key={l.id} className="snail-tile" style={{ animationDelay: `${0.04 + i * 0.05}s` }}>
                  <a
                    href={l.href}
                    onClick={go}
                    onPointerEnter={() => setHot(i)}
                    onFocus={() => setHot(i)}
                    onBlur={() => setHot((h) => (h === i ? null : h))}
                    aria-label={`${l.label}${soon ? ", coming soon" : ""}`}
                    aria-disabled={soon || undefined}
                    className={cn("outline-none", soon ? "cursor-default" : "cursor-pointer")}
                  >
                    <g
                      style={{
                        transform: `translate(${t.nx * lift}px, ${t.ny * lift}px)`,
                        transition: "transform .2s cubic-bezier(.22,1,.36,1), opacity .2s",
                        opacity: hot !== null && hot !== i ? 0.72 : 1,
                      }}
                    >
                      <path d={t.d} fill={fill} stroke={fill} strokeWidth="6" strokeLinejoin="round" />
                      <text
                        x={t.x}
                        y={t.y}
                        transform={`rotate(${t.rot.toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)})`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="9.5"
                        fontWeight="800"
                        letterSpacing=".8"
                        fill={soon ? "#6b638f" : "#2a1a78"}
                        style={{ pointerEvents: "none", textTransform: "uppercase" }}
                      >
                        {l.short}
                      </text>
                      {soon ? (
                        <circle cx={t.x + t.nx * 13} cy={t.y + t.ny * 13} r="2" fill="#d97706" pointerEvents="none" />
                      ) : null}
                    </g>
                  </a>
                </g>
              );
            })}
          </svg>

          {/* the hovered tool's name, one slim pill (no extra boxes) */}
          <p
            aria-live="polite"
            className="mx-auto mt-1 flex h-8 w-fit max-w-full items-center gap-2 rounded-full border border-white/15 bg-[#0d0a26]/95 px-3.5 text-[12px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(79_70_229/0.7)] backdrop-blur"
          >
            {tool ? (
              <>
                <span className="truncate">{tool.label}</span>
                <span className={cn("size-1.5 shrink-0 rounded-full", tool.status === "live" ? "bg-[#34d399]" : "bg-[#ffb55e]")} />
                <span className="shrink-0 text-[10px] tracking-wider text-white/60 uppercase">
                  {tool.status === "live" ? "Live" : "Soon"}
                </span>
              </>
            ) : (
              <span className="text-white/60">Choose a tool</span>
            )}
          </p>
        </div>
      ) : null}
    </div>
  );
}
