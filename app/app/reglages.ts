import { secours, type Reglages } from "./tarifs.ts";

const entier = (v: unknown, min: number) => Number.isInteger(v) && +v! >= min;
export function valides(v: unknown): v is Reglages {
  const r = v as Reglages | null;
  return (
    !!r &&
    Array.isArray(r.tarifs) &&
    r.tarifs.length > 0 &&
    r.tarifs.every(
      (t) =>
        entier(t?.min, 1) &&
        (t.max === null || entier(t.max, t.min)) &&
        entier(t.prix, 1),
    ) &&
    entier(r.menage, 0) &&
    entier(r.capacite, 1) &&
    typeof r.heureArrivee === "string" &&
    typeof r.heureDepart === "string"
  );
}

// Tarifs et informations du séjour enregistrés dans l’admin, relus au plus une
// fois par minute. En cas de panne, l’erreur laisse en ligne la dernière page
// réussie, donc les derniers prix connus.
export async function lireReglages(): Promise<Reglages> {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: cle } = process.env;
  if (!url || !cle) return secours;
  try {
    const r = await fetch(
      `${url}/rest/v1/rpc/reglages_publics?p_etablissement=stella-lodge`,
      {
        headers: { apikey: cle },
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!r.ok) throw new Error(`code ${r.status}`);
    const v: unknown = await r.json();
    if (!valides(v)) throw new Error("réponse inattendue");
    return { ...v, tarifs: [...v.tarifs].sort((a, b) => a.min - b.min) };
  } catch (e) {
    // Une panne pendant la publication ne doit pas l’empêcher.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error("Tarifs de l’admin non lus, grille de secours utilisée", e);
    return secours;
  }
}
