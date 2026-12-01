import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateWeight } from "./weight.ts";

// Circle Ø1200 × 3000, 3 mm shell, 4 mm flat dishes, 2 baffles, mild steel
const A = Math.PI * 600 ** 2;
const P = Math.PI * 1200;
const base = { areaMm2: A, perimeterMm: P, lengthMm: 3000, shellMm: 3, dishMm: 4, embossMm: 0, baffles: 2, density: 7850 };

test("shell weight uses the mid-surface perimeter", () => {
  const r = estimateWeight(base);
  assert.ok(r.ok);
  const expected = ((P + Math.PI * 3) / 1000) * 3 * 0.003 * 7850;
  assert.ok(Math.abs(r.shellKg - expected) < 1e-6);
});

test("flat dishes and baffles are the same plate", () => {
  const r = estimateWeight(base);
  assert.ok(r.ok);
  assert.ok(Math.abs(r.dishKg - r.baffleKg) < 1e-9); // two dishes vs two baffles
  assert.equal(r.dishAreaFactor, 1);
});

test("embossed ends weigh more than flat ends", () => {
  const flat = estimateWeight(base);
  const dome = estimateWeight({ ...base, embossMm: 150 });
  assert.ok(flat.ok && dome.ok);
  assert.ok(dome.dishKg > flat.dishKg);
  assert.ok(Math.abs(dome.dishAreaFactor - (1 + (150 / 600) ** 2)) < 1e-9);
});

test("liquid and operating weight", () => {
  const r = estimateWeight({ ...base, filledM3: 3.2, liquidDensity: 1000 });
  assert.ok(r.ok);
  assert.equal(r.liquidKg, 3200);
  assert.ok(Math.abs((r.operatingKg as number) - (r.steelKg + 3200)) < 1e-9);
});

test("rejects bad input", () => {
  const r = estimateWeight({ ...base, shellMm: 0 });
  assert.ok(!r.ok);
});
