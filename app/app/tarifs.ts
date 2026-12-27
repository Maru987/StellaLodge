// Sans maximum, le tarif vaut pour toutes les durées suivantes.
export type Tarif = { min: number; max: number | null; prix: number };
export type Reglages = {
  tarifs: Tarif[];
  menage: number;
  capacite: number;
  heureArrivee: string;
  heureDepart: string;
};
// Secours pour le développement ou une base injoignable pendant la publication.
// Les vrais tarifs se modifient dans l’admin.
export const secours: Reglages = {
  tarifs: [
    { min: 1, max: 1, prix: 15000 },
    { min: 2, max: 5, prix: 13500 },
    { min: 7, max: 29, prix: 12000 },
  ],
  menage: 3500,
  capacite: 6,
  heureArrivee: "14 h",
  heureDepart: "11 h",
};
export const montant = (n: number) => n.toLocaleString("fr-FR") + " XPF";
export const pluriel = (n: number, mot: string) =>
  `${n} ${mot}${n > 1 ? "s" : ""}`;
export const duree = ({ min, max }: Tarif) =>
  max === null
    ? `${pluriel(min, "nuit")} ou plus`
    : max === min
      ? pluriel(min, "nuit")
      : `${min} à ${max} nuits`;
export function estimer(
  { tarifs, menage }: Reglages,
  debut: string,
  fin: string,
) {
  const nuits = (Date.parse(fin) - Date.parse(debut)) / 86400000;
  if (!Number.isInteger(nuits) || nuits < 1) return null;
  const tarif = tarifs.find(
    (t) => nuits >= t.min && nuits <= (t.max ?? Infinity),
  );
  return {
    nuits,
    prix: tarif?.prix,
    total: tarif ? tarif.prix * nuits + menage : null,
  };
}
