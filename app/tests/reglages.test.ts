// Tarifs lus dans l’admin, sans réseau : node --test tests/reglages.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { chevauche, nuitPrise } from "../app/dates.ts";
import { lirePrises, lireReglages } from "../app/reglages.ts";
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
test("une panne ou une réponse incomplète n’affiche aucun prix", async () => {
  for (const [v, s] of [
    [{}, 404],
    [null, 200],
    [{ ...secours, tarifs: [] }, 200],
  ] as const) {
    repondre(v, s);
    const r = await lireReglages();
    assert.deepEqual([r.tarifs, r.menage], [[], null]);
    assert.equal(estimer(r, "2027-01-01", "2027-01-03")?.total, null);
  }
});
test("dates prises : le jour du départ reste libre, une panne se signale", async () => {
  repondre([{ debut: "2027-03-08", fin: "2027-03-12" }]);
  const p = (await lirePrises())!;
  assert.deepEqual(
    ["2027-03-07", "2027-03-08", "2027-03-11", "2027-03-12"].map((d) =>
      nuitPrise(p, d),
    ),
    [false, true, true, false],
  );
  assert.equal(chevauche(p, "2027-03-12", "2027-03-14"), false);
  assert.equal(chevauche(p, "2027-03-05", "2027-03-08"), false);
  assert.equal(chevauche(p, "2027-03-05", "2027-03-20"), true);
  for (const [v, s] of [
    [{}, 404],
    [{ debut: 1 }, 200],
    [[{ debut: "x", fin: "y" }], 200],
  ] as const) {
    repondre(v, s);
    assert.equal(await lirePrises(), null);
  }
});
