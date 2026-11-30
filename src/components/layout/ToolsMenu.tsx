"use client";

import { CalculatorIcon, PlusIcon, RulerIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { type NavItem, toolLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

const W = 480;
const H = 470;
const CX = 240;
const CY = 228;
const R0 = 188; // start radius: the spiral begins right under the "Tools" title
const K = 0.12; // decay per radian
const T_END = 6.6;
const NODE_T = [0.75, 2.35, 3.95, 5.55] as const;
const START = -Math.PI / 2; // 12 o'clock, then clockwise (screen angle grows clockwise)

const at = (t: number) => {
  const r = R0 * Math.exp(-K * t);
  const a = START + t;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
};

const Icon = ({ name }: { name: "volume" | "bend" }) =>
  name === "volume" ? (
    <CalculatorIcon aria-hidden="true" className="size-6" />
  ) : (
    <RulerIcon aria-hidden="true" className="size-6" />
  );

/**
 * Desktop "Tools" item. Hover or keyboard focus opens a glass dial: a slowly spinning disc with soft
 * edges, and a spiral that curls clockwise out of the title with one node per tool.
 */
export function ToolsMenu({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const timer = useRef<number | undefined>(undefined);
  const touchRef = useRef(false);
  const panelId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const p = at((T_END * i) / 90);
      pts.push(`${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
    }
    return pts.join("");
  }, []);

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
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <TrackedLink
        href={item.href}
        aria-current={active ? "page" : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onPointerDown={(e) => {
          touchRef.current = e.pointerType === "touch";
        }}
        onClick={(e) => {
          // Touch has no hover: the first tap opens the dial, the second follows the link.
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
          id={panelId}
          className="tools-panel-in absolute top-full left-1/2 z-50 -mt-1 pt-3"
          style={{ width: W, height: H }}
        >
          {/* glass plate */}
          <div className="absolute inset-x-0 top-3 bottom-0 overflow-hidden rounded-[2.2rem] border border-white/20 bg-[#0b0a16]/75 shadow-[0_40px_90px_-20px_rgb(79_70_229/0.55),0_1px_0_rgb(255_255_255/0.2)_inset] backdrop-blur-2xl backdrop-saturate-150">
            <div aria-hidden="true" className="absolute -top-24 -left-20 size-72 rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.55),transparent_65%)] blur-2xl" />
            <div aria-hidden="true" className="absolute -right-20 -bottom-24 size-80 rounded-full bg-[radial-gradient(circle,rgb(47_139_255/0.45),transparent_65%)] blur-2xl" />

            {/* spinning disc, soft edges, hole in the middle */}
            <div
              aria-hidden="true"
              className="dvd-spin absolute rounded-full opacity-80"
              style={{
                width: 400,
                height: 400,
                left: CX - 200,
                top: CY - 200 - 12,
                background:
                  "repeating-radial-gradient(circle at 50% 50%, rgb(255 255 255 / .09) 0 1px, transparent 1px 7px), conic-gradient(from 20deg, #7c5cff, #2f8bff, #5cf0ff, #ffffff, #a78bfa, #ff7ad9, #7c5cff, #2f8bff, #ffffff, #7c5cff)",
                maskImage:
                  "radial-gradient(circle, transparent 0 7%, #000 10%, #000 52%, transparent 71%)",
                WebkitMaskImage:
                  "radial-gradient(circle, transparent 0 7%, #000 10%, #000 52%, transparent 71%)",
                filter: "blur(1.2px) saturate(1.2)",
              }}
            />
            {/* glass sheen over the disc */}
            <div
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                width: 400,
                height: 400,
                left: CX - 200,
                top: CY - 200 - 12,
                background:
                  "radial-gradient(circle at 32% 24%, rgb(255 255 255 / .28), transparent 42%)",
                maskImage: "radial-gradient(circle, #000 40%, transparent 70%)",
                WebkitMaskImage: "radial-gradient(circle, #000 40%, transparent 70%)",
              }}
            />

            {/* spiral */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${W} ${H}`}
              className="pointer-events-none absolute inset-x-0 top-[-12px] h-full w-full"
            >
              <defs>
                <linearGradient id={`${panelId}-g`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#d9ccff" />
                  <stop offset=".5" stopColor="#8fa8ff" />
                  <stop offset="1" stopColor="#5cf0ff" />
                </linearGradient>
                <filter id={`${panelId}-b`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>
              </defs>
              <path className="tools-spiral" pathLength={1} d={path} fill="none" stroke="#8f7dff" strokeOpacity=".7" strokeWidth="14" strokeLinecap="round" filter={`url(#${panelId}-b)`} />
              <path className="tools-spiral" pathLength={1} d={path} fill="none" stroke={`url(#${panelId}-g)`} strokeWidth="2.2" strokeLinecap="round" />
            </svg>

            <p className="absolute top-3 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-white/60 uppercase">
              Tools
            </p>

            <ul aria-label="Tools" className="absolute inset-0 top-[-12px]">
              {toolLinks.map((t, i) => {
                const p = at(NODE_T[i]);
                const delay = `${0.35 + i * 0.16}s`;
                const pos = { left: p.x, top: p.y, animationDelay: delay } as const;
                if (t.empty)
                  return (
                    <li key={`e${i}`} className="tools-node absolute" style={pos}>
                      <span
                        role="img"
                        aria-label="Reserved for a future tool"
                        className="grid size-14 place-items-center rounded-full border border-dashed border-white/30 bg-white/[0.04] text-white/40 backdrop-blur-md"
                      >
                        <PlusIcon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 text-[11px] whitespace-nowrap text-white/45">
                        {t.label}
                      </span>
                    </li>
                  );
                return (
                  <li key={t.href} className="tools-node absolute" style={pos}>
                    <TrackedLink
                      href={t.href}
                      event={{ name: "cta_click", label: t.label, location: "header_tools_dial" }}
                      className="group/n flex flex-col items-center focus-visible:outline-none"
                    >
                      <span className="grid size-14 place-items-center rounded-full border border-white/40 bg-linear-to-br from-[#7c5cff]/80 to-[#2f8bff]/80 text-white shadow-[0_10px_30px_-6px_rgb(79_70_229/0.9),0_1px_0_rgb(255_255_255/0.4)_inset] backdrop-blur-md transition group-hover/n:scale-110 group-focus-visible/n:scale-110 group-focus-visible/n:ring-4 group-focus-visible/n:ring-white/50">
                        <Icon name={t.icon} />
                      </span>
                      <span className="absolute top-full mt-1.5 text-center whitespace-nowrap">
                        <span className="block text-[13px] font-semibold text-white">{t.label}</span>
                        <span className="block text-[10.5px] text-white/60">{t.description}</span>
                      </span>
                    </TrackedLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
