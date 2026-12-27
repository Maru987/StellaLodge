// De la première nuit prise au jour du départ, qui reste libre pour une arrivée.
export type Periode = { debut: string; fin: string };
export const nuitPrise = (prises: Periode[], d: string) =>
  prises.some((p) => p.debut <= d && d < p.fin);
export const chevauche = (prises: Periode[], arrivee: string, depart: string) =>
  prises.some((p) => arrivee < p.fin && p.debut < depart);
export const aujourdHui = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Pacific/Tahiti" }).format(
    new Date(),
  );
