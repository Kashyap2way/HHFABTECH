"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const KEY = "hh_tool_theme";

/** Daytime (06:00 to 18:00 local time) is light, the rest of the day is dark. */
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

/** Runs before first paint (inline, right after the wrapper opens) so there is no dark-to-light flash. */
const INIT = `(function(){try{var o=sessionStorage.getItem("${KEY}");var h=new Date().getHours();var t=(o==="light"||o==="dark")?o:(h>=6&&h<18?"light":"dark");document.currentScript.parentElement.setAttribute("data-tool-theme",t)}catch(e){}})()`;

/**
 * Shared shell of the volume and bend calculators: follows the visitor's local time and has a
 * small corner button to switch. The choice lasts for the browser session; a new visit goes back
 * to the time of day. The palette itself lives in globals.css (".tool-root").
 */
export function ToolThemeRoot({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(readOverride() ?? byClock());
    // keep following the clock until the visitor picks a theme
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
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant script, no user input */}
      <script dangerouslySetInnerHTML={{ __html: INIT }} />
      {children}
      <button
        type="button"
        onClick={toggle}
        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
        title={light ? "Dark mode" : "Light mode"}
        className="tool-theme-btn fixed bottom-4 left-4 z-40 grid size-10 cursor-pointer place-items-center rounded-full border shadow-lg backdrop-blur-xl transition hover:scale-105 focus-visible:ring-3 focus-visible:ring-[#8f7dff]/60 focus-visible:outline-none"
      >
        {light ? <MoonIcon aria-hidden="true" className="size-[18px]" /> : <SunIcon aria-hidden="true" className="size-[18px]" />}
      </button>
    </div>
  );
}
