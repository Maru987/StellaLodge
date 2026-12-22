// Alerte à l’hôte, sans réseau : node --test tests/alerte.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
Object.assign(process.env, {
  SUPABASE_URL: "https://base.test",
  SUPABASE_PUBLISHABLE_KEY: "publique",
});
const route = "../app/api/demande/route.ts";
const { POST } = await import(route);
console.error = () => {};

type Appel = { url: string; init: RequestInit };
async function envoyer(base: number, mail: number | Error, env = {}, v = {}) {
  for (const k of ["ALERTE_RESEND_KEY", "ALERTE_EMAIL", "ADMIN_URL"])
    delete process.env[k];
  Object.assign(process.env, env);
  const appels: Appel[] = [];
  globalThis.fetch = async (url, init) => {
    appels.push({ url: String(url), init: init! });
    const s = String(url).startsWith("https://base.test") ? base : mail;
    if (s instanceof Error) throw s;
    return new Response(s === 204 ? null : "{}", { status: s });
  };
  const r = await POST(
    new Request("http://site.test/api/demande", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        arrivee: "2027-03-08",
        depart: "2027-03-12",
        voyageurs: "3",
        nom: "Nom Secret",
        courriel: "Voyageur@example.org",
        telephone: "+689 11 22 33 44",
        message: "Message privé",
        ...v,
      }),
    }),
  );
  return { statut: r.status, mails: appels.filter((a) => a.url.includes("resend")) };
}
const env = {
  ALERTE_RESEND_KEY: "cle",
  ALERTE_EMAIL: "a@example.org, b@example.org",
  ADMIN_URL: "https://admin.test",
};

test("prévient l’hôte sans transmettre les coordonnées du voyageur", async () => {
  const { statut, mails } = await envoyer(204, 200, env);
  assert.equal(statut, 200);
  assert.equal(mails.length, 1);
  const brut = String(mails[0].init.body);
  const corps = JSON.parse(brut);
  assert.deepEqual(corps.to, ["a@example.org", "b@example.org"]);
  assert.equal(corps.subject, "Nouvelle demande du 8 mars 2027 au 12 mars 2027");
  assert.match(corps.text, /3 voyageurs[^]*https:\/\/admin\.test/);
  assert.doesNotMatch(brut, /Secret|oyageur@|11 22|privé/);
});
test("même demande, même empreinte ; autres dates, autre empreinte", async () => {
  const cle = async (v: object) =>
    new Headers((await envoyer(204, 200, env, v)).mails[0].init.headers).get("idempotency-key");
  assert.equal(await cle({}), await cle({ courriel: "voyageur@example.org" }));
  assert.notEqual(await cle({}), await cle({ depart: "2027-03-13" }));
});
test("un e-mail en échec ne fait pas échouer la demande", async () => {
  for (const mail of [403, 500, new Error("panne")])
    assert.equal((await envoyer(204, mail, env)).statut, 200);
});
test("aucun e-mail si la demande est refusée ou l’alerte non configurée", async () => {
  const refus = await envoyer(400, 200, env);
  assert.deepEqual([refus.statut, refus.mails.length], [502, 0]);
  const sans = await envoyer(204, 200);
  assert.deepEqual([sans.statut, sans.mails.length], [200, 0]);
});
