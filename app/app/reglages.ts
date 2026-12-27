import type { Periode } from "./dates.ts";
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

const lire = async (fonction: string): Promise<unknown> => {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: cle } = process.env;
  const r = await fetch(
    `${url}/rest/v1/rpc/${fonction}?p_etablissement=stella-lodge`,
    {
      headers: { apikey: cle! },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    },
  );
  if (!r.ok) throw new Error(`code ${r.status}`);
  return r.json();
};
const sansBase = () =>
  !process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY;

// Séjours acceptés et dates bloquées. Rien si la base ne répond pas : un
// calendrier vide ferait croire que tout est libre.
export async function lirePrises(): Promise<Periode[] | null> {
  if (sansBase()) return [];
  try {
    const v = await lire("dates_prises");
    const jour = /^\d{4}-\d{2}-\d{2}$/;
    if (
      !Array.isArray(v) ||
      !v.every((p) => jour.test(p?.debut) && jour.test(p?.fin))
    )
      throw new Error("réponse inattendue");
    return v;
  } catch (e) {
    console.error("Dates prises non lues", e);
    return null;
  }
}

// Tarifs et informations du séjour enregistrés dans l’admin, relus à chaque
// visite : une page gardée en mémoire montrerait l’ancien prix au premier
// visiteur. Si la base ne répond pas, aucun prix n’est affiché.
export async function lireReglages(): Promise<Reglages> {
  if (sansBase()) return secours;
  try {
    const v = await lire("reglages_publics");
    if (!valides(v)) throw new Error("réponse inattendue");
    return { ...v, tarifs: [...v.tarifs].sort((a, b) => a.min - b.min) };
  } catch (e) {
    console.error("Tarifs de l’admin non lus", e);
    return { ...secours, tarifs: [], menage: null };
  }
}
