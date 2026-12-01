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
 * Client shell — owns theme state and the toggle button.
 * The anti-flash <script> is rendered by the parent server component (ToolThemeRoot)
 * so it executes before hydration without triggering the React script warning.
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

  useEffect(() => {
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
      className={cn("tool-root", className)}
      data-tool-theme={theme}
      suppressHydrationWarning
    >
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant init script, no user input */}
      <script dangerouslySetInnerHTML={{ __html: initScript }} suppressHydrationWarning />
      {children}
      <button
        type="button"
        onClick={toggle}
        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
        title={light ? "Dark mode" : "Light mode"}
        className="tool-theme-btn fixed bottom-4 left-4 z-40 grid size-10 cursor-pointer place-items-center rounded-full border shadow-lg backdrop-blur-xl transition hover:scale-105 focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none"
      >
        {light ? (
          <MoonIcon aria-hidden="true" className="size-[18px]" />
        ) : (
          <SunIcon aria-hidden="true" className="size-[18px]" />
        )}
      </button>
    </div>
  );
}
