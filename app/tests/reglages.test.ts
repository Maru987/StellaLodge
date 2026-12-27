// Tarifs lus dans l’admin, sans réseau : node --test tests/reglages.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { lireReglages } from "../app/reglages.ts";
import { duree, estimer, secours } from "../app/tarifs.ts";
console.error = () => {};
const repondre = (v: unknown, status = 200) => {
  globalThis.fetch = async () => Response.json(v, { status });
};
test("sans base configurée, la grille de secours sert", async () => {
  assert.equal(await lireReglages(), secours);
});
test("les tarifs de l’admin remplacent la grille, dans l’ordre", async () => {
  Object.assign(process.env, {
    SUPABASE_URL: "https://base.test",
    SUPABASE_PUBLISHABLE_KEY: "publique",
  });
  repondre({
    ...secours,
    tarifs: [
      { min: 30, max: null, prix: 9000 },
      { min: 1, max: 29, prix: 16000 },
    ],
  });
  const r = await lireReglages();
  assert.deepEqual(r.tarifs.map(duree), ["1 à 29 nuits", "30 nuits ou plus"]);
  assert.equal(estimer(r, "2027-01-01", "2027-02-15")?.total, 45 * 9000 + 3500);
});
test("une panne ou une réponse incomplète garde la dernière page", async () => {
  for (const [v, s] of [
    [{}, 404],
    [null, 200],
    [{ ...secours, tarifs: [] }, 200],
  ] as const) {
    repondre(v, s);
    await assert.rejects(lireReglages());
  }
  // Pendant la publication seulement, la grille de secours prend le relais.
  process.env.NEXT_PHASE = "phase-production-build";
  assert.equal(await lireReglages(), secours);
});
