import { createHash } from "node:crypto";

// Transmet la demande à la base. La fonction demander_sejour refait tous les
// contrôles et n’autorise aucune lecture, aucune clé secrète n’est nécessaire.
const url = process.env.SUPABASE_URL;
const cle = process.env.SUPABASE_PUBLISHABLE_KEY;
const texte = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const reponse = (status: number) =>
  Response.json({ recu: status === 200 }, { status });

// Prévient l’hôte par e-mail, sans coordonnées ni message du voyageur. Un échec
// n’annule rien : la demande est déjà enregistrée et visible dans l’admin.
async function alerter(
  arrivee: string,
  depart: string,
  voyageurs: number,
  courriel: string,
) {
  const { ALERTE_RESEND_KEY, ALERTE_EMAIL, ALERTE_EXPEDITEUR, ADMIN_URL } =
    process.env;
  if (!ALERTE_RESEND_KEY || !ALERTE_EMAIL) return;
  try {
    const jour = (d: string) =>
      new Date(d).toLocaleDateString("fr-FR", {
        dateStyle: "long",
        timeZone: "UTC",
      });
    const dates = `${jour(arrivee)} au ${jour(depart)}`;
    const nombre = `${voyageurs} voyageur${voyageurs > 1 ? "s" : ""}`;
    // Même demande renvoyée dans la journée : un seul e-mail.
    const empreinte = createHash("sha256")
      .update([courriel.toLowerCase(), arrivee, depart].join("|"))
      .digest("hex");
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${ALERTE_RESEND_KEY}`,
        "content-type": "application/json",
        "idempotency-key": empreinte,
      },
      body: JSON.stringify({
        from: ALERTE_EXPEDITEUR || "Stella Lodge <onboarding@resend.dev>",
        to: ALERTE_EMAIL.split(",").map((a) => a.trim()),
        subject: `Nouvelle demande du ${dates}`,
        text: [
          "Une nouvelle demande vous attend.",
          `Du ${dates}, ${nombre}.`,
          ADMIN_URL
            ? `Y répondre : ${ADMIN_URL}`
            : "Ouvrez votre espace de gestion pour y répondre.",
        ].join("\n\n"),
      }),
      cache: "no-store",
      // Avec les 8 s de la base, reste sous les 12 s attendues par le formulaire.
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok && r.status !== 409)
      console.error("Alerte non envoyée, code", r.status);
  } catch {
    console.error("Alerte non envoyée");
  }
}

export async function POST(request: Request) {
  if (!url || !cle) return reponse(503);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reponse(415);
  const brut = await request.text();
  if (brut.length > 10000) return reponse(413);
  let v: Record<string, unknown>;
  try {
    v = JSON.parse(brut);
  } catch {
    return reponse(400);
  }
  if (!v || typeof v !== "object") return reponse(400);
  // Champ invisible : seul un robot le remplit.
  if (v.site) return reponse(200);
  try {
    const r = await fetch(`${url}/rest/v1/rpc/demander_sejour`, {
      method: "POST",
      headers: { apikey: cle, "content-type": "application/json" },
      body: JSON.stringify({
        p_etablissement: "stella-lodge",
        p_arrivee: texte(v.arrivee, 10),
        p_depart: texte(v.depart, 10),
        p_voyageurs: Number(v.voyageurs),
        p_nom: texte(v.nom, 120),
        p_courriel: texte(v.courriel, 254),
        p_telephone: texte(v.telephone, 40),
        p_message: texte(v.message, 2000),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) {
      console.error("Demande non enregistrée, code", r.status);
      return reponse(502);
    }
  } catch {
    console.error("Demande non enregistrée, base injoignable");
    return reponse(502);
  }
  await alerter(
    texte(v.arrivee, 10),
    texte(v.depart, 10),
    Number(v.voyageurs),
    texte(v.courriel, 254),
  );
  return reponse(200);
}
