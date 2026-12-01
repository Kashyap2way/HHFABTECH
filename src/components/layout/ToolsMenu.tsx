"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { type NavItem, toolLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Desktop "Tools" nav item. Hover or keyboard focus opens a minimal white
 * dropdown — width fitted to content, no animations or decorations.
 */
export function ToolsMenu({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const timer = useRef<number | undefined>(undefined);
  const touchRef = useRef(false);
  const panelId = useId();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => { window.clearTimeout(timer.current); setOpen(true); };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 160);
  };

  return (
    <div
      className="relative"
      onPointerEnter={(e) => { if (e.pointerType !== "touch") show(); }}
      onPointerLeave={(e) => { if (e.pointerType !== "touch") hide(); }}
      onFocus={show}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide(); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      {/* Trigger — identical style to other nav links */}
      <TrackedLink
        href={item.href}
        aria-current={active ? "page" : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onPointerDown={(e) => { touchRef.current = e.pointerType === "touch"; }}
        onClick={(e) => {
          if (touchRef.current && !open) { e.preventDefault(); show(); }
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

      {/* Dropdown */}
      {open ? (
        <div
          id={panelId}
          className="absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2"
        >
          <ul
            aria-label="Tools"
            className="w-max overflow-hidden rounded-2xl border border-black/[0.06] bg-white py-1.5 shadow-[0_8px_30px_-6px_rgb(0_0_0/0.14)]"
          >
            {toolLinks.map((t) => (
              <li key={t.id}>
                {t.status === "live" ? (
                  <TrackedLink
                    href={t.href}
                    event={{ name: "cta_click", label: t.label, location: "header_tools_menu" }}
                    className="flex items-center gap-3 px-4 py-2.5 text-[14px] font-semibold text-brand transition-colors hover:bg-muted hover:text-gold-dark"
                  >
                    {t.label}
                    {t.description ? (
                      <span className="text-[12px] font-normal text-muted-foreground">
                        {t.description.split(".")[0]}
                      </span>
                    ) : null}
                  </TrackedLink>
                ) : (
                  <span className="flex cursor-default items-center gap-3 px-4 py-2.5 text-[14px] font-semibold text-muted-foreground/60">
                    {t.label}
                    <span className="rounded-full border border-current/30 px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                      Soon
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
