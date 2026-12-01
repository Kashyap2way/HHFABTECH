import { ToolThemeShell } from "./ToolThemeShell";
import type { ReactNode } from "react";

/** Runs before first paint (inline, right after the wrapper opens) so there is no dark-to-light flash. */
const KEY = "hh_tool_theme";
const INIT = `(function(){try{var o=sessionStorage.getItem("${KEY}");var h=new Date().getHours();var t=(o==="light"||o==="dark")?o:(h>=6&&h<18?"light":"dark");document.currentScript.parentElement.setAttribute("data-tool-theme",t)}catch(e){}})()`;

/**
 * Server component wrapper — renders the inline anti-flash <script> (valid in server components),
 * then delegates the interactive toggle and theme state to the client shell.
 */
export function ToolThemeRoot({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ToolThemeShell className={className} initScript={INIT}>
      {children}
    </ToolThemeShell>
  );
}
