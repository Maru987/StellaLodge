export const menage = 3500;
export const tarifs = [
  { min: 1, max: 1, prix: 15000 },
  { min: 2, max: 5, prix: 13500 },
  { min: 7, max: 29, prix: 12000 },
];
export const montant = (n: number) => n.toLocaleString("fr-FR") + " XPF";
export function estimer(debut: string, fin: string) {
  const nuits = (Date.parse(fin) - Date.parse(debut)) / 86400000;
  if (!Number.isInteger(nuits) || nuits < 1) return null;
  const tarif = tarifs.find((t) => nuits >= t.min && nuits <= t.max);
  return {
    nuits,
    prix: tarif?.prix,
    total: tarif ? tarif.prix * nuits + menage : null,
  };
}
