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

// Tarifs et informations du séjour enregistrés dans l’admin, relus à chaque
// visite : une page gardée en mémoire montrerait l’ancien prix au premier
// visiteur. Si la base ne répond pas, aucun prix n’est affiché.
export async function lireReglages(): Promise<Reglages> {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: cle } = process.env;
  if (!url || !cle) return secours;
  try {
    const r = await fetch(
      `${url}/rest/v1/rpc/reglages_publics?p_etablissement=stella-lodge`,
      {
        headers: { apikey: cle },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!r.ok) throw new Error(`code ${r.status}`);
    const v: unknown = await r.json();
    if (!valides(v)) throw new Error("réponse inattendue");
    return { ...v, tarifs: [...v.tarifs].sort((a, b) => a.min - b.min) };
  } catch (e) {
    console.error("Tarifs de l’admin non lus", e);
    return { ...secours, tarifs: [], menage: null };
  }
}
