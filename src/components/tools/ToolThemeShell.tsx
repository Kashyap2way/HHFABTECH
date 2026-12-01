"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const KEY = "hh_tool_theme";

const byClock = (): Theme => {
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "light" : "dark";
};

const readOverride = (): Theme | null => {
  try {
    const v = sessionStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
};

/**
 * Client shell — owns theme state.
 * Renders a visible labelled toggle button anchored top-right inside the page,
 * and passes children through. The anti-flash script is injected by the server
 * parent (ToolThemeRoot) to avoid the React client-script warning.
 */
export function ToolThemeShell({
  children,
  className,
  initScript,
}: {
  children: ReactNode;
  className?: string;
  initScript: string;
}) {
  const [theme, setTheme] = useState<Theme>("dark");

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(readOverride() ?? byClock());
    const id = window.setInterval(() => {
      if (!readOverride()) setTheme(byClock());
    }, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      sessionStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
  };

  const light = theme === "light";

  return (
    <div
      className={cn("tool-root relative", className)}
      data-tool-theme={theme}
      suppressHydrationWarning
    >
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant init script, no user input */}
      <script dangerouslySetInnerHTML={{ __html: initScript }} suppressHydrationWarning />

      {/* Visible inline theme toggle — rendered only after hydration to avoid mismatch */}
      {mounted ? (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-30 flex justify-end px-5 sm:px-6 md:top-6 lg:px-10 2xl:px-16">
          <button
            type="button"
            onClick={toggle}
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            {light ? (
              <MoonIcon aria-hidden="true" className="size-4" />
            ) : (
              <SunIcon aria-hidden="true" className="size-4" />
            )}
            {light ? "Dark mode" : "Light mode"}
          </button>
        </div>
      ) : null}

      {children}
    </div>
  );
}
