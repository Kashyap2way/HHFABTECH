"use client";

import { LockIcon } from "lucide-react";
import { useState } from "react";
import { devUnlock, unlockBend } from "@/lib/rollbend/unlock";

/** Dark password form shared by the dialog and the gate. Uses the weight-estimate password. */
export function BendPasswordForm({ onUnlocked }: { onUnlocked: () => void }) {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg("");
        setBusy(true);
        const r = await unlockBend(password);
        setBusy(false);
        if (r.ok) {
          setPassword("");
          onUnlocked();
        } else setMsg(r.message);
      }}
    >
      <p className="flex items-start gap-2 text-sm leading-relaxed text-[#b9b4dd]">
        <LockIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#8f7dff]" />
        The bend plan is password protected. Use the same access password as the weight estimate.
      </p>
      <div>
        <label htmlFor="bend-pw" className="mb-1.5 block text-[12.5px] font-semibold text-[#d5d0f5]">
          Access password
        </label>
        <input
          id="bend-pw"
          type="password"
          autoComplete="off"
          maxLength={200}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={msg ? true : undefined}
          aria-describedby={msg ? "bend-pw-err" : undefined}
          className="h-12 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 font-mono text-base text-white outline-none placeholder:text-white/30 focus-visible:border-[#8f7dff] focus-visible:ring-4 focus-visible:ring-[#7c5cff]/25 md:text-sm"
        />
        {msg ? (
          <p id="bend-pw-err" role="alert" className="mt-1.5 text-[13px] font-medium text-[#ff9db5]">
            {msg}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!password || busy}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-linear-to-r from-[#7c5cff] to-[#2f8bff] px-7 text-sm font-semibold text-white shadow-[0_8px_26px_rgb(79_70_229/0.5)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Checking…" : "Unlock"}
        </button>
        {process.env.NODE_ENV !== "production" ? (
          <button
            type="button"
            onClick={() => {
              devUnlock();
              onUnlocked();
            }}
            className="cursor-pointer text-xs text-[#8a84b8] underline underline-offset-4 hover:text-white"
          >
            Skip (local development only)
          </button>
        ) : null}
      </div>
    </form>
  );
}
