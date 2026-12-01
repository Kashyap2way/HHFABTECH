/**
 * Bend-plan access. Uses the SAME password check as the weight estimate: POST /api/weight-auth
 * (Netlify function), so the password string never ships in this bundle. A successful check keeps a
 * token in sessionStorage for this browser tab only.
 */
const UNLOCK_KEY = "hh_bend_unlock_v1";
const PLAN_KEY = "hh_bend_plan_v1";
const MAX_AGE_MS = 8 * 60 * 60 * 1000;

export type StoredPlanInput = {
  shape: "spell" | "circle" | "oval";
  W: number;
  H: number;
  L: number;
  Rw: number;
  Rh: number;
  bend: number;
  thicknessMm: number;
  /** calculator's own sheet-length estimate, for comparison */
  toolSheetMm: number;
  savedAt: number;
};

/** DEMO MODE: the bend plan needs no password. Set to false to bring the password gate back. */
const DEMO_OPEN = true;

export function isBendUnlocked(): boolean {
  if (DEMO_OPEN) return true;
  try {
    const raw = sessionStorage.getItem(UNLOCK_KEY);
    if (!raw) return false;
    const v = JSON.parse(raw) as { token?: string; at?: number };
    return !!v.token && typeof v.at === "number" && Date.now() - v.at < MAX_AGE_MS;
  } catch {
    return false;
  }
}

export function lockBend() {
  try {
    sessionStorage.removeItem(UNLOCK_KEY);
  } catch {
    /* ignore */
  }
}

export async function unlockBend(
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const res = await fetch("/api/weight-auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    let json: { token?: string } | null = null;
    try {
      json = (await res.json()) as { token?: string };
    } catch {
      /* endpoint missing: local `next dev` without the Netlify functions */
    }
    if (res.status === 200 && json?.token) {
      sessionStorage.setItem(UNLOCK_KEY, JSON.stringify({ token: json.token, at: Date.now() }));
      return { ok: true };
    }
    if (res.status === 503) return { ok: false, message: "Password check is not configured yet." };
    if (res.status === 401) return { ok: false, message: "Access denied. Check the password." };
    if (res.status === 429) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
    return { ok: false, message: "The password check is only available on the live site." };
  } catch {
    return { ok: false, message: "Could not reach the server. Check your connection." };
  }
}

/** Development only: lets you test the page locally where the Netlify function does not exist. */
export function devUnlock() {
  if (process.env.NODE_ENV === "production") return;
  sessionStorage.setItem(UNLOCK_KEY, JSON.stringify({ token: "dev", at: Date.now() }));
}

export function savePlanInput(p: Omit<StoredPlanInput, "savedAt">) {
  try {
    sessionStorage.setItem(PLAN_KEY, JSON.stringify({ ...p, savedAt: Date.now() }));
  } catch {
    /* ignore */
  }
}

export function loadPlanInput(): StoredPlanInput | null {
  try {
    const raw = sessionStorage.getItem(PLAN_KEY);
    return raw ? (JSON.parse(raw) as StoredPlanInput) : null;
  } catch {
    return null;
  }
}
