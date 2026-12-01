import type { Config } from "@netlify/functions";
import { calculateTankWeight } from "../lib/weight.mts";

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

/**
 * POST with the tank figures -> weights.
 * DEMO MODE: the bearer-token check is disabled. To re-protect, restore
 * `verifyToken(token, process.env.WEIGHT_TOKEN_SECRET)` and the password form in WeightPanel.
 */
export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Not allowed" }, 405);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const result = calculateTankWeight((body ?? {}) as Record<string, unknown>);
  return "errors" in result
    ? json({ errors: result.errors }, 400)
    : json(result);
};

export const config: Config = {
  path: "/api/weight-calc",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
